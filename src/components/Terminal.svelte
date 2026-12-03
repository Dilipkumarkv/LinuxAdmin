<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Terminal as XTerm } from 'xterm';
  import { FitAddon } from 'xterm-addon-fit';
  import { WebLinksAddon } from 'xterm-addon-web-links';
  import 'xterm/css/xterm.css';
  import { runCommand, initializeVM, isVMReady } from '$lib/webvm';
  import type { Task } from '$lib/courses';

  export let task: Task | null = null;
  export let onCommand: (cmd: string, output: string, exitCode: number) => void = () => {};

  let terminalContainer: HTMLDivElement;
  let term: XTerm | null = null;
  let fitAddon: FitAddon | null = null;
  let currentCommand = '';
  let commandHistory: string[] = [];
  let historyIndex = -1;
  let cwd = '/root';
  let ready = false;
  let resizeObserver: ResizeObserver | null = null;

  async function setupTerminal() {
    if (!terminalContainer) return;

    term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'monospace',
      theme: {
        background: '#0b0f14',
        foreground: '#e8eaed',
        cursor: '#00d4aa',
        selection: '#00d4aa44',
        black: '#1a1a2e',
        red: '#ff4d6a',
        green: '#00d4aa',
        yellow: '#ffb800',
        blue: '#6366f1',
        magenta: '#c084fc',
        cyan: '#22d3ee',
        white: '#e8eaed',
        brightBlack: '#4a4a6a',
        brightRed: '#ff6b85',
        brightGreen: '#22e8bb',
        brightYellow: '#ffcc33',
        brightBlue: '#818cf8',
        brightMagenta: '#d8b4fe',
        brightCyan: '#67e8f9',
        brightWhite: '#ffffff'
      },
      convertEol: true,
      scrollback: 1000
    });

    fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.loadAddon(new WebLinksAddon());

    term.open(terminalContainer);
    fitAddon.fit();
    term.focus();
    resizeObserver = new ResizeObserver(() => fitAddon?.fit());
    resizeObserver.observe(terminalContainer);

    term.write('\r\n\x1b[1;32m>_ LinuxAdmin Terminal\x1b[0m\r\n');
    term.write('\x1b[2mType commands to interact with the Linux system.\x1b[0m\r\n\r\n');
    
    ready = true;

    window.addEventListener('resize', handleResize);
  }

  function writePrompt() {
    if (!term) return;
    term.write('\r\n');
    term.write(`\x1b[1;32m${cwd}\x1b[0m \x1b[1;36m$\x1b[0m `);
  }

  function handleKey(event: KeyboardEvent) {
    if (!term || !ready) return;

    const { key, ctrlKey, metaKey } = event;

    if (ctrlKey || metaKey) {
      if (key === 'c') {
        term.write('^C\r\n');
        currentCommand = '';
        writePrompt();
        return;
      }
      if (key === 'l') {
        term.clear();
        writePrompt();
        term.write(currentCommand);
        return;
      }
      return;
    }

    switch (key) {
      case 'Enter':
        event.preventDefault();
        executeCommand(currentCommand);
        currentCommand = '';
        historyIndex = -1;
        break;
      case 'Backspace':
        if (currentCommand.length > 0) {
          currentCommand = currentCommand.slice(0, -1);
          term.write('\b \b');
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
          historyIndex++;
          clearCurrentLine();
          currentCommand = commandHistory[commandHistory.length - 1 - historyIndex];
          term.write(currentCommand);
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          clearCurrentLine();
          currentCommand = commandHistory[commandHistory.length - 1 - historyIndex];
          term.write(currentCommand);
        } else if (historyIndex === 0) {
          historyIndex = -1;
          clearCurrentLine();
          currentCommand = '';
        }
        break;
      case 'Tab':
        event.preventDefault();
        handleTabComplete();
        break;
      default:
        if (key.length === 1 && !ctrlKey && !metaKey) {
          currentCommand += key;
          term.write(key);
        }
    }
  }

  function clearCurrentLine() {
    if (!term) return;
    term.write('\r\x1b[2K');
    term.write(`\x1b[1;32m${cwd}\x1b[0m \x1b[1;36m$\x1b[0m `);
  }

  async function handleTabComplete() {
    const commands = ['ls', 'cd', 'cat', 'echo', 'mkdir', 'cp', 'mv', 'rm', 'pwd', 'whoami', 'hostname', 'ps', 'top', 'systemctl', 'apt', 'grep', 'find', 'wc', 'chmod', 'chown', 'sudo', 'ssh', 'scp', 'rsync'];
    const matches = commands.filter(c => c.startsWith(currentCommand));
    if (matches.length === 1) {
      const completion = matches[0].slice(currentCommand.length);
      currentCommand += completion;
      term.write(completion);
    } else if (matches.length > 1) {
      term.write('\r\n');
      term.write(matches.join('  '));
      term.write('\r\n');
      writePrompt();
      term.write(currentCommand);
    }
  }

  async function executeCommand(cmd: string) {
    if (!cmd.trim()) {
      writePrompt();
      return;
    }

    commandHistory.push(cmd);
    if (commandHistory.length > 100) commandHistory.shift();

    try {
      const result = await runCommand('sh', ['-c', cmd], { timeout: 30000, cwd });
      
      if (result.stdout) term.write(result.stdout);
      if (result.stderr) term.write(`\x1b[31m${result.stderr}\x1b[0m`);
      
      if (cmd.startsWith('cd ')) {
        const newDir = cmd.slice(3).trim();
        const result = await runCommand('sh', ['-c', `cd "${newDir}" && pwd`], { cwd });
        if (result.exitCode === 0 && result.stdout.trim()) {
          cwd = result.stdout.trim();
        }
      } else if (cmd === 'cd' || cmd === 'cd ~') {
        cwd = '/root';
      }

      onCommand(cmd, result.stdout, result.exitCode);
    } catch (error) {
      term.write(`\x1b[31mError: ${error}\x1b[0m`);
    }

    writePrompt();
  }

  function handleResize() {
    if (fitAddon) fitAddon.fit();
  }

  onMount(async () => {
    await setupTerminal();

    try {
      if (!isVMReady()) {
        term?.write('\x1b[2mStarting Linux VM (the first boot downloads the image and can take a moment)...\x1b[0m\r\n');
        await initializeVM();
        term?.write('\x1b[1;32mLinux VM ready.\x1b[0m\r\n');
      }

      if (task?.initialState?.commands) {
        for (const cmd of task.initialState.commands) {
          await executeCommand(cmd);
        }
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      term?.write(`\x1b[1;31m${message}\x1b[0m\r\n`);
    }

    writePrompt();
  });

  onDestroy(() => {
    window.removeEventListener('resize', handleResize);
    resizeObserver?.disconnect();
    term?.dispose();
  });
</script>

<div
  class="terminal-container flex-1 flex flex-col min-w-0"
  bind:this={terminalContainer}
  on:keydown={handleKey}
  role="application"
  tabindex="0"
>
  <div class="terminal-header px-3 py-2 border-b border-border bg-surface-2 flex items-center justify-between">
    <span class="text-sm font-mono text-muted">/root</span>
    <div class="flex items-center gap-2">
      <span class="w-2 h-2 rounded-full bg-green-500" title="Connected"></span>
      <span class="text-xs text-muted">CheerpX</span>
    </div>
  </div>
  <div class="flex-1 overflow-hidden" style="min-height: 400px;"></div>
</div>

<style>
  .terminal-container { height: 100%; min-width: 320px; }
  .min-w-0 { min-width: 0; }
  .px-3 { padding-left: 12px; padding-right: 12px; }
  .py-2 { padding-top: 8px; padding-bottom: 8px; }
  .border-b { border-bottom: 1px solid var(--border); }
  .bg-surface-2 { background: var(--surface-2); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .flex-1 { flex: 1; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .text-sm { font-size: 0.875rem; }
  .text-xs { font-size: 0.75rem; }
  .font-mono { font-family: var(--mono); }
  .text-muted { color: var(--muted); }
  .w-2 { width: 8px; }
  .h-2 { height: 8px; }
  .rounded-full { border-radius: 9999px; }
  .bg-green-500 { background: #22c55e; }
</style>
