<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Terminal as XTerm } from 'xterm';
  import { FitAddon } from 'xterm-addon-fit';
  import { WebLinksAddon } from 'xterm-addon-web-links';
  import 'xterm/css/xterm.css';
  import {
    runCommand,
    runShellScript,
    initializeVM,
    isVMReady,
    resetRootFilesystem,
    writeFile
  } from '$lib/webvm';
  import { t } from '$lib/i18n';
  import { ACCENT_COLORS, uiSettings } from '$lib/ui';
  import { getCourse, type Task } from '$lib/courses';

  export let task: Task | null = null;
  export let onCommand: (cmd: string, output: string, exitCode: number, cwd: string) => void = () => {};

  let terminalHost: HTMLDivElement;
  let term: XTerm | null = null;
  let fitAddon: FitAddon | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let currentCommand = '';
  let cursor = 0;
  let commandHistory: string[] = [];
  let historyIndex = -1;
  let cwd = '/root';
  // Physical row the cursor is on, relative to the first row of the input.
  // Long commands wrap, so clearing only the current line leaves ghosts.
  let lastInputRow = 0;
  // Keystrokes typed while a command runs are kept and restored afterwards.
  let typeahead = '';
  let typeaheadSubmit = false;
  // Multi-line shell input: heredocs, if/fi blocks, for/done loops, and
  // backslash continuations are collected here until the construct is closed.
  let pendingCommand = '';
  let continuing = false;
  let ready = false;
  let running = false;
  let preparing = false;
  let appliedTaskId = '';
  let pendingTask: Task | null = null;
  let vmError = '';
  let copied = false;

  const CWD_MARKER = '__LINUXADMIN_CWD__';

  const COMMANDS = [
    'apt', 'awk', 'bash', 'cat', 'cd', 'chage', 'chmod', 'chown', 'chpasswd', 'cp',
    'crontab', 'cut', 'date', 'df', 'dpkg', 'du', 'echo', 'find', 'free', 'getent',
    'grep', 'groupadd', 'head', 'hostname', 'id', 'ip', 'kill', 'last', 'ln', 'ls',
    'lsmod', 'mkdir', 'mkfifo', 'modprobe', 'mount', 'mv', 'nice', 'passwd', 'pgrep',
    'pidof', 'ping', 'ps', 'pwd', 'renice', 'rm', 'rmdir', 'rsync', 'sed', 'sleep',
    'sort', 'ss', 'stat', 'su', 'sudo', 'tail', 'tar', 'touch', 'tr', 'umount',
    'uname', 'uniq', 'useradd', 'userdel', 'usermod', 'wc', 'whoami', 'yes'
  ];

  function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const value = hex.replace('#', '');
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function accentHex(): string {
    return ACCENT_COLORS[$uiSettings.accent] || ACCENT_COLORS.green;
  }

  function accentAnsi(): string {
    const { r, g, b } = hexToRgb(accentHex());
    return `\x1b[38;2;${r};${g};${b}m`;
  }

  function promptText(): string {
    if (continuing) return '\x1b[2m>\x1b[0m ';
    return `${accentAnsi()}${cwd}\x1b[0m ${accentAnsi()}$\x1b[0m `;
  }

  // Typed command echoes in bold white like the CMD app, prompt stays accent.
  function commandText(): string {
    return `\x1b[1;97m${currentCommand}\x1b[0m`;
  }

  function applyTerminalTheme() {
    if (!term) return;
    const hex = accentHex();
    (term.options as any).theme = {
      ...(term.options.theme as any),
      cursor: hex,
      selectionBackground: `${hex}40`,
      green: hex,
      brightGreen: hex
    };
  }

  $: if (term) applyTerminalTheme();

  /** Visible width of the current prompt, ignoring colour escape codes. */
  function promptWidth(): number {
    return continuing ? 2 : cwd.length + 3;
  }

  /**
   * Position of character index `index` in the input, relative to the first
   * row of the prompt. Uses the same wrap rule as xterm (the cursor stays on
   * the last column until the next character is written).
   */
  function inputPosition(index: number): { row: number; col: number } {
    const cols = term?.cols || 80;
    const total = promptWidth() + index;
    if (total === 0) return { row: 0, col: 0 };
    return { row: Math.floor((total - 1) / cols), col: ((total - 1) % cols) + 1 };
  }

  function renderInput() {
    if (!term) return;

    // Move back to the first row occupied by the input, then clear everything
    // from there down. Nothing is supposed to be below the prompt while the
    // student is editing, so this also removes old wrapped fragments.
    if (lastInputRow > 0) term.write(`\x1b[${lastInputRow}A`);
    term.write('\r\x1b[0J');
    term.write(promptText());
    term.write(commandText());

    const end = inputPosition(currentCommand.length);
    const target = inputPosition(cursor);
    if (end.row > target.row) term.write(`\x1b[${end.row - target.row}A`);
    term.write('\r');
    if (target.col > 0) term.write(`\x1b[${target.col}C`);
    lastInputRow = target.row;
  }

  function writePrompt() {
    lastInputRow = 0;
    term?.write(promptText());
  }

  /** Put the cursor after the whole displayed command before echoing Enter. */
  function finishInputLine() {
    if (!term) return;
    const end = inputPosition(currentCommand.length);
    if (end.row > lastInputRow) term.write(`\x1b[${end.row - lastInputRow}B`);
    term.write('\r');
    if (end.col > 0) term.write(`\x1b[${end.col}C`);
    lastInputRow = 0;
  }

  function writeOutput(text: string) {
    if (!term || !text) return;
    term.write(text);
    if (!text.endsWith('\n') && !text.endsWith('\r')) term.write('\r\n');
  }

  function resetLine() {
    currentCommand = '';
    cursor = 0;
    historyIndex = -1;
  }

  function resetContinuation() {
    pendingCommand = '';
    continuing = false;
  }

  /**
   * Remove heredoc bodies before checking shell syntax. A heredoc body is data,
   * so words such as `if` inside it must not affect block detection.
   */
  function stripHeredocBodies(text: string): { stripped: string; open: string | null } {
    const lines = text.split('\n');
    const kept: string[] = [];
    const pending: Array<{ delimiter: string; stripTabs: boolean }> = [];

    for (const line of lines) {
      if (pending.length > 0) {
        const current = pending[0];
        const comparable = current.stripTabs ? line.replace(/^\t+/, '') : line;
        if (comparable === current.delimiter) pending.shift();
        continue;
      }

      kept.push(line);
      const operator = /(?:^|[^<])<<(-?)[ \t]*(['"]?)([A-Za-z0-9_]+)\2/g;
      let match: RegExpExecArray | null;
      while ((match = operator.exec(line)) !== null) {
        pending.push({ delimiter: match[3], stripTabs: match[1] === '-' });
      }
    }

    return { stripped: kept.join('\n'), open: pending[0]?.delimiter ?? null };
  }

  function hasUnclosedQuote(text: string): boolean {
    let quote: '"' | "'" | null = null;
    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      if (quote === "'") {
        if (char === "'") quote = null;
        continue;
      }
      if (char === '\\') {
        index++;
        continue;
      }
      if (quote === '"') {
        if (char === '"') quote = null;
        continue;
      }
      if (char === "'" || char === '"') quote = char;
    }
    return quote !== null;
  }

  function hasOpenBlock(text: string): boolean {
    const cleaned = text
      .replace(/'[^']*'/g, "''")
      .replace(/"(?:\\.|[^"\\])*"/g, '""')
      .replace(/(^|[ \t])#.*$/gm, '$1');
    const tokens = cleaned.match(/\b(if|fi|for|done|while|until|case|esac)\b/g) || [];
    const stack: string[] = [];

    const remove = (names: string[]) => {
      for (let index = stack.length - 1; index >= 0; index--) {
        if (names.includes(stack[index])) {
          stack.splice(index, 1);
          return;
        }
      }
    };

    for (const token of tokens) {
      if (token === 'fi') remove(['if']);
      else if (token === 'done') remove(['for', 'while', 'until']);
      else if (token === 'esac') remove(['case']);
      else stack.push(token);
    }

    return stack.length > 0;
  }

  function isScriptComplete(text: string): boolean {
    const { stripped, open } = stripHeredocBodies(text);
    if (open !== null) return false;
    if (hasUnclosedQuote(stripped)) return false;

    const withoutTrailingSpace = stripped.replace(/[ \t]+$/gm, '');
    const trailingBackslashes = withoutTrailingSpace.match(/\\+$/)?.[0].length ?? 0;
    if (trailingBackslashes % 2 === 1) return false;

    const lastLine = stripped.split('\n').pop() ?? '';
    if (/(\|\||&&|\|)[ \t]*$/.test(lastLine)) return false;

    return !hasOpenBlock(stripped);
  }

  function submitInputLine() {
    if (!term) return;

    const line = currentCommand;
    finishInputLine();
    const script = pendingCommand ? `${pendingCommand}\n${line}` : line;
    resetLine();

    if (!isScriptComplete(script)) {
      pendingCommand = script;
      continuing = true;
      term.write('\r\n');
      writePrompt();
      return;
    }

    resetContinuation();
    void executeCommand(script);
  }

  function sanitizeScript(text: string): string {
    return text
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '  ')
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function insertText(text: string) {
    if (!text) return;
    const clean = text
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '  ')
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
      .split('\n')
      .map((part) => part.trim())
      .filter(Boolean)
      // The line editor accepts one line at a time. Joining a multi-line
      // paste with semicolons lets the student review it before pressing
      // Enter, instead of executing half a script immediately.
      .join('; ')
      .slice(0, 4000);
    if (!clean) return;
    currentCommand =
      currentCommand.slice(0, cursor) + clean + currentCommand.slice(cursor);
    cursor += clean.length;
    renderInput();
  }

  function handlePaste(event: ClipboardEvent) {
    if (!ready || running) return;
    event.preventDefault();
    const text = event.clipboardData?.getData('text') ?? '';
    if (!text) return;

    if (!/[\r\n]/.test(text)) {
      insertText(text);
      return;
    }

    // A pasted script may contain heredocs and if/for blocks. Execute it as a
    // single shell script instead of joining the lines with semicolons.
    const pasted = sanitizeScript(text);
    if (!pasted) return;

    const script = currentCommand ? `${currentCommand}\n${pasted}` : pasted;
    currentCommand = '';
    cursor = 0;
    resetContinuation();
    if (lastInputRow > 0) term?.write(`\x1b[${lastInputRow}A`);
    term?.write('\r\x1b[0J');
    lastInputRow = 0;
    term?.write(
      `\x1b[2m${script.split('\n').join('\r\n')}\x1b[0m\r\n`
    );
    void executeCommand(script);
  }

  function handleKey(event: KeyboardEvent) {
    if (!term || !ready || event.isComposing) return;

    const { key, ctrlKey, metaKey } = event;

    if (running) {
      if (ctrlKey && key.toLowerCase() === 'c') {
        event.preventDefault();
        typeahead = '';
        typeaheadSubmit = false;
        term.write('^C\r\n');
        term.write('\x1b[2mThe running command will stop at its timeout.\x1b[0m\r\n');
        return;
      }
      if (ctrlKey || metaKey) return;

      // Keep type-ahead instead of silently dropping it. It is restored at the
      // prompt when the current command finishes.
      if (key === 'Enter') {
        event.preventDefault();
        typeaheadSubmit = true;
      } else if (key === 'Backspace') {
        event.preventDefault();
        typeahead = typeahead.slice(0, -1);
      } else if (key.length === 1) {
        event.preventDefault();
        if (typeahead.length < 4000) typeahead += key;
      }
      return;
    }

    if (ctrlKey || metaKey) {
      switch (key.toLowerCase()) {
        case 'c':
          event.preventDefault();
          if (running) {
            term.write('^C\r\n');
            term.write('\x1b[2mThe running command will stop at its timeout.\x1b[0m\r\n');
          } else {
            term.write('^C\r\n');
            resetLine();
            resetContinuation();
            writePrompt();
          }
          return;
        case 'l':
          event.preventDefault();
          term.clear();
          lastInputRow = 0;
          renderInput();
          return;
        case 'a':
          event.preventDefault();
          cursor = 0;
          renderInput();
          return;
        case 'e':
          event.preventDefault();
          cursor = currentCommand.length;
          renderInput();
          return;
        case 'u':
          event.preventDefault();
          currentCommand = currentCommand.slice(cursor);
          cursor = 0;
          renderInput();
          return;
        case 'k':
          event.preventDefault();
          currentCommand = currentCommand.slice(0, cursor);
          renderInput();
          return;
        case 'w': {
          event.preventDefault();
          const before = currentCommand.slice(0, cursor).replace(/\s*\S+\s*$/, '');
          currentCommand = before + currentCommand.slice(cursor);
          cursor = before.length;
          renderInput();
          return;
        }
        default:
          return;
      }
    }

    switch (key) {
      case 'Enter':
        event.preventDefault();
        submitInputLine();
        break;
      case 'Backspace':
        event.preventDefault();
        if (running || cursor === 0) return;
        currentCommand = currentCommand.slice(0, cursor - 1) + currentCommand.slice(cursor);
        cursor--;
        renderInput();
        break;
      case 'Delete':
        event.preventDefault();
        if (running) return;
        currentCommand = currentCommand.slice(0, cursor) + currentCommand.slice(cursor + 1);
        renderInput();
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (running || commandHistory.length === 0) return;
        if (historyIndex < commandHistory.length - 1) historyIndex++;
        currentCommand = commandHistory[commandHistory.length - 1 - historyIndex];
        cursor = currentCommand.length;
        renderInput();
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (running) return;
        if (historyIndex > 0) {
          historyIndex--;
          currentCommand = commandHistory[commandHistory.length - 1 - historyIndex];
        } else {
          historyIndex = -1;
          currentCommand = '';
        }
        cursor = currentCommand.length;
        renderInput();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (cursor > 0) {
          cursor--;
          term.write('\x1b[D');
        }
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (cursor < currentCommand.length) {
          cursor++;
          term.write('\x1b[C');
        }
        break;
      case 'Home':
        event.preventDefault();
        cursor = 0;
        renderInput();
        break;
      case 'End':
        event.preventDefault();
        cursor = currentCommand.length;
        renderInput();
        break;
      case 'Tab':
        event.preventDefault();
        if (!running) handleTabComplete();
        break;
      default:
        if (key.length === 1 && !ctrlKey && !metaKey) {
          event.preventDefault();
          if (running) return;
          currentCommand =
            currentCommand.slice(0, cursor) + key + currentCommand.slice(cursor);
          cursor++;
          renderInput();
        }
    }
  }

  function handleTabComplete() {
    if (!term || cursor !== currentCommand.length) return;
    const matches = COMMANDS.filter((command) => command.startsWith(currentCommand));
    if (matches.length === 1) {
      const completion = matches[0].slice(currentCommand.length);
      currentCommand += completion;
      cursor = currentCommand.length;
      renderInput();
    } else if (matches.length > 1) {
      term.write('\r\n');
      term.write(matches.join('  '));
      term.write('\r\n');
      lastInputRow = 0;
      renderInput();
    }
  }

  async function executeCommand(raw: string) {
    const command = raw.trim();
    if (!command) {
      term?.write('\r\n');
      writePrompt();
      return;
    }

    if (running) {
      // Should not happen through the line editor, but never run two commands
      // against the VM's single console stream at the same time.
      typeahead = command;
      return;
    }

    // Multi-line scripts are usually pasted; they are not useful as a single
    // history entry because the line editor edits one line at a time.
    if (!command.includes('\n')) {
      commandHistory.push(command);
      if (commandHistory.length > 100) commandHistory.shift();
    }
    term?.write('\r\n');
    running = true;

    try {
      // Run the command and ask the same shell to report its final working
      // directory. A plain `cd` special case would go stale as soon as the
      // student ran `cd /tmp && pwd` or changed directory inside a script.
      const script = `${command}
__lx_status=$?
printf '\\n${CWD_MARKER}%s\\n' "$PWD"
exit $__lx_status`;

      const result = await runCommand('sh', ['-c', script], {
        timeout: 30000,
        cwd
      });

      let stdout = result.stdout;
      const markerIndex = stdout.lastIndexOf(CWD_MARKER);
      if (markerIndex >= 0) {
        const markerLine = stdout.slice(markerIndex + CWD_MARKER.length).split(/\r?\n/, 1)[0];
        if (markerLine.startsWith('/')) cwd = markerLine.trim();
        stdout = stdout.slice(0, markerIndex).replace(/\r?\n$/, '');
      }

      if (stdout) writeOutput(stdout);
      if (result.stderr) writeOutput(`\x1b[31m${result.stderr}\x1b[0m`);
      if (result.exitCode !== 0 && !result.stderr) {
        writeOutput(`\x1b[2m[exit ${result.exitCode}]\x1b[0m`);
      }

      onCommand(command, stdout, result.exitCode, cwd);
    } catch (error) {
      writeOutput(`\x1b[31mError: ${error instanceof Error ? error.message : String(error)}\x1b[0m`);
    } finally {
      running = false;
      writePrompt();

      const queued = typeahead;
      const submit = typeaheadSubmit;
      typeahead = '';
      typeaheadSubmit = false;
      if (queued) {
        currentCommand = queued;
        cursor = queued.length;
        renderInput();

        if (submit) {
          resetLine();
          finishInputLine();
          void executeCommand(queued);
          return;
        }
      }

      if (pendingTask) {
        const next = pendingTask;
        pendingTask = null;
        void prepareTask(next);
      }
    }
  }

  async function prepareTask(nextTask: Task) {
    if (!term || !ready) return;
    if (appliedTaskId === nextTask.id) return;
    if (running || preparing) {
      pendingTask = nextTask;
      return;
    }

    preparing = true;
    running = true;
    cwd = '/root';
    resetLine();
    resetContinuation();
    lastInputRow = 0;
    typeahead = '';
    typeaheadSubmit = false;
    term.reset();
    term.write(`${accentAnsi()}>_ LinuxAdmin Terminal\x1b[0m\r\n`);
    const week = getCourse(nextTask.courseId)?.week;
    term.write(
      `\x1b[2m${week ? `Week ${week} · ` : ''}${nextTask.title}\x1b[0m\r\n\r\n`
    );

    try {
      const files = Object.entries(nextTask.initialState?.files || {});
      const commands = nextTask.initialState?.commands || [];

      for (const [filePath, content] of files) {
        const directory = filePath.includes('/') ? filePath.slice(0, filePath.lastIndexOf('/')) : '/';
        await runShellScript(`mkdir -p '${directory.replace(/'/g, `'\\''`)}'`, {
          timeout: 10000,
          cwd: '/root'
        });
        // Overwrite seeded files so a task always starts from the documented
        // state, even if the student edited them during an earlier attempt.
        await writeFile(filePath, content);
      }

      for (const command of commands) {
        await runShellScript(command, { timeout: 20000, cwd: '/root' });
      }

      appliedTaskId = nextTask.id;
      if (files.length > 0 || commands.length > 0) {
        term.write('\x1b[2mLab files are ready.\x1b[0m\r\n');
      }
    } catch (error) {
      term.write(
        `\x1b[31mCould not prepare lab files: ${
          error instanceof Error ? error.message : String(error)
        }\x1b[0m\r\n`
      );
    } finally {
      preparing = false;
      running = false;
      writePrompt();
      if (pendingTask && pendingTask.id !== appliedTaskId) {
        const queued = pendingTask;
        pendingTask = null;
        void prepareTask(queued);
      }
    }
  }

  function handleResize() {
    fitAddon?.fit();
  }

  async function setupTerminal() {
    if (!terminalHost) return;

    term = new XTerm({
      cursorBlink: true,
      cursorStyle: 'block',
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      theme: {
        background: '#060a10',
        foreground: '#cccccc',
        cursor: accentHex(),
        cursorAccent: '#060a10',
        selectionBackground: `${accentHex()}40`,
        black: '#0b1420',
        red: '#f87171',
        green: accentHex(),
        yellow: '#fbbf24',
        blue: '#60a5fa',
        magenta: '#e879f9',
        cyan: '#38bdf8',
        white: '#e5e5e5',
        brightBlack: '#4b5563',
        brightRed: '#fca5a5',
        brightGreen: accentHex(),
        brightYellow: '#fde68a',
        brightBlue: '#93c5fd',
        brightMagenta: '#f0abfc',
        brightCyan: '#7dd3fc',
        brightWhite: '#ffffff'
      },
      convertEol: true,
      scrollback: 2000,
      allowProposedApi: true
    });

    // All input is handled in handleKey so line editing and paste are under
    // our control; xterm only renders the console.
    term.attachCustomKeyEventHandler(() => false);

    fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.loadAddon(new WebLinksAddon());

    term.open(terminalHost);
    fitAddon.fit();
    term.focus();

    resizeObserver = new ResizeObserver(() => fitAddon?.fit());
    resizeObserver.observe(terminalHost);
    window.addEventListener('resize', handleResize);

    term.write(`\r\n${accentAnsi()}>_ LinuxAdmin Terminal\x1b[0m\r\n`);
    term.write('\x1b[2mCheerpX Debian in your browser. Type a command and press Enter.\x1b[0m\r\n\r\n');
  }

  $: if (ready && task && task.id !== appliedTaskId) {
    void prepareTask(task);
  }

  let booting = false;

  function handleResetVM() {
    if (!ready || running || preparing) return;
    if (window.confirm(t('terminal.reset_confirm'))) resetRootFilesystem();
  }

  async function copyOutput() {
    if (!term) return;
    const buffer = term.buffer.active;
    const lines: string[] = [];
    const start = Math.max(0, buffer.length - 120);
    for (let index = start; index < buffer.length; index++) {
      const line = buffer.getLine(index);
      if (line) lines.push(line.translateToString(true).replace(/\s+$/, ''));
    }
    const text = lines.join('\n').trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      window.setTimeout(() => (copied = false), 1200);
    } catch {
      // Clipboard permission can be denied; the terminal still works.
    }
  }

  function clearTerminal() {
    if (!term || !ready) return;
    term.clear();
    lastInputRow = 0;
    renderInput();
  }

  async function bootVM() {
    if (booting || ready) return;
    if (!window.crossOriginIsolated) {
      term?.write(
        '\x1b[2mPreparing the isolated browser environment. The page will reload once.\x1b[0m\r\n'
      );
      window.setTimeout(() => {
        if (window.crossOriginIsolated) return;
        vmError =
          'Cross-origin isolation is unavailable. Reload the page. If it still fails, the service worker could not register.';
        term?.write(`\x1b[1;31m${vmError}\x1b[0m\r\n`);
      }, 5000);
      return;
    }
    booting = true;
    vmError = '';

    try {
      if (!isVMReady()) {
        term?.write(
          '\x1b[2mStarting Debian (the first boot downloads the filesystem and can take a moment)...\x1b[0m\r\n'
        );
        await initializeVM();
        term?.write(`${accentAnsi()}\x1b[1m✔ Linux VM ready.\x1b[0m\r\n`);
      }
      ready = true;
      if (task) void prepareTask(task);
    } catch (e) {
      vmError = e instanceof Error ? e.message : String(e);
      term?.write(`\x1b[1;31m${vmError}\x1b[0m\r\n`);
    } finally {
      booting = false;
    }
  }

  onMount(async () => {
    await setupTerminal();
    void bootVM();
  });

  onDestroy(() => {
    window.removeEventListener('resize', handleResize);
    resizeObserver?.disconnect();
    term?.dispose();
  });
</script>

<!-- svelte-ignore a11y-no-noninteractive-tabindex a11y-no-static-element-interactions a11y-no-noninteractive-element-interactions -->
<div
  class="terminal-container flex-1 flex flex-col min-w-0"
  on:keydown={handleKey}
  on:paste={handlePaste}
  on:click={() => term?.focus()}
  role="application"
  aria-label="Linux terminal"
  tabindex="0"
>
  <div class="terminal-header flex items-center justify-between gap-2 px-3 py-1.5 border-b border-border bg-surface">
    <div class="status-strip flex items-center gap-2 min-w-0 flex-1">
      <span
        class="status-dot {vmError ? 'err' : ready ? 'ok' : booting ? 'busy' : 'warn'}"
        title={vmError || (ready ? t('terminal.connected') : 'Starting')}
      ></span>
      <span class="text-[11px] font-mono text-muted truncate">
        {vmError ? vmError : running ? t('terminal.running') : ready ? 'GNU/Linux Shell (CheerpX Debian) — VM Ready' : t('terminal.cheerpx')}
      </span>
      <span class="text-[11px] font-mono text-accent truncate hidden sm:inline">{cwd}</span>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      {#if copied}
        <span class="text-xs text-success">{t('terminal.copied')}</span>
      {/if}
      <button class="icon-btn" on:click={copyOutput} disabled={!ready} title={t('terminal.copy')} aria-label={t('terminal.copy')}>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
      </button>
      <button class="icon-btn" on:click={clearTerminal} disabled={!ready || running || preparing} title={t('terminal.clear')} aria-label={t('terminal.clear')}>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16"/></svg>
      </button>
      {#if vmError}
        <button class="vm-retry" on:click={bootVM} disabled={booting}>
          {booting ? 'Retrying...' : 'Retry VM'}
        </button>
      {:else if ready}
        <button
          class="vm-retry"
          on:click={handleResetVM}
          disabled={running || preparing}
          title={t('terminal.reset_confirm')}
        >
          {t('terminal.reset_vm')}
        </button>
      {/if}
    </div>
  </div>
  <div class="terminal-host flex-1 overflow-hidden" bind:this={terminalHost}></div>
</div>

<style>
  .terminal-container { height: 100%; min-width: 320px; }
  .terminal-host { min-height: 300px; padding: 10px 12px; }
  .min-w-0 { min-width: 0; }
  .px-3 { padding-left: 12px; padding-right: 12px; }
  .py-1\.5 { padding-top: 6px; padding-bottom: 6px; }
  .border-b { border-bottom: 1px solid var(--border); }
  .bg-surface { background: var(--surface); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .flex-1 { flex: 1; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .shrink-0 { flex-shrink: 0; }
  .text-xs { font-size: 0.75rem; }
  .font-mono { font-family: var(--mono); }
  .text-muted { color: var(--muted); }
  .text-accent { color: var(--accent); }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hidden { display: none; }
  @media (min-width: 640px) { .sm\:inline { display: inline; } }
  /* CMD-app style status strip in the terminal header. */
  .status-strip {
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.04);
  }
  .w-4 { width: 16px; }
  .h-4 { height: 16px; }
  .text-success { color: var(--success); }
  .vm-retry {
    padding: 2px 8px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
    color: var(--fg);
    font-size: 0.75rem;
    cursor: pointer;
  }
  .vm-retry:hover { border-color: var(--accent); color: var(--accent); }
</style>
