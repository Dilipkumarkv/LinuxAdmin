export interface VMState {
  status: 'idle' | 'initializing' | 'ready' | 'error';
  error?: string;
}

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  duration: number;
}

// CheerpX's own CDN-backed disk backend. Unlike GitHub release assets it
// supports CORS and byte ranges, so it works from GitHub Pages.
const DISK_IMAGE_URL = 'wss://disks.webvm.io/debian_large_20230522_5044875331.ext2';
const IDB_DEVICE_NAME = 'linuxadmin-rootfs-v1';
const RESET_FLAG = 'linuxadmin-reset-rootfs';
const DEFAULT_TIMEOUT = 30000;

let cx: any = null;
let initPromise: Promise<void> | null = null;
let decoder: TextDecoder | null = null;
let outputBuffer = '';
let outputGeneration = 0;
let capturedGeneration = 0;
let timeoutPath: string | null = null;
let commandQueue: Promise<unknown> = Promise.resolve();

function capture(buffer: Uint8Array) {
  if (!decoder) return;
  if (capturedGeneration !== outputGeneration) return;
  outputBuffer += decoder.decode(buffer, { stream: true });
}

function beginCapture(): void {
  capturedGeneration = ++outputGeneration;
  outputBuffer = '';
}

function stopCapture(): void {
  outputGeneration++;
}

/**
 * Ask for a clean overlay on the next page load. Deleting the IndexedDB
 * database while CheerpX still has it open would block, so the actual delete
 * happens at the start of the next initialisation.
 */
export function resetRootFilesystem(): void {
  try {
    localStorage.setItem(RESET_FLAG, '1');
  } catch {
    // Storage can be unavailable in private modes; the reload still helps.
  }
  location.reload();
}

async function prepareRootFilesystem(): Promise<void> {
  let requested = false;
  try {
    requested = localStorage.getItem(RESET_FLAG) === '1';
  } catch {
    return;
  }
  if (!requested) return;

  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(IDB_DEVICE_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });

  try {
    localStorage.removeItem(RESET_FLAG);
  } catch {
    // Ignore storage errors; the delete has already run.
  }
}

export async function initializeVM(): Promise<void> {
  if (cx) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!window.crossOriginIsolated) {
      throw new Error(
        'The virtual machine needs cross-origin isolation. Reload the page to finish setup.'
      );
    }

    await prepareRootFilesystem();
    const CheerpX = await import('@leaningtech/cheerpx');

    // Stream the root filesystem from CheerpX's cloud backend and keep local
    // changes in IndexedDB so files survive a reload.
    const cloudDevice = await CheerpX.CloudDevice.create(DISK_IMAGE_URL);
    const cacheDevice = await CheerpX.IDBDevice.create(IDB_DEVICE_NAME);
    const overlayDevice = await CheerpX.OverlayDevice.create(cloudDevice, cacheDevice);

    // `proc` and `devs` are required by CheerpX; the type definitions are
    // stricter than the runtime for these pseudo-filesystem entries.
    const mounts: any[] = [
      { type: 'ext2', path: '/', dev: overlayDevice },
      { type: 'devs', path: '/dev' },
      { type: 'proc', path: '/proc' }
    ];

    const instance = await CheerpX.Linux.create({ mounts });
    cx = instance;

    decoder = new TextDecoder('utf-8');
    instance.setCustomConsole(capture, 120, 40);

    // Use coreutils timeout to stop runaway commands at the source. If it is
    // missing, the JavaScript-side deadline is still enforced below.
    beginCapture();
    try {
      await instance.run('/bin/sh', ['-c', 'command -v timeout 2>/dev/null || true'], {
        cwd: '/'
      });
      const candidate = outputBuffer.trim().split(/\r?\n/).pop() || '';
      timeoutPath = candidate.startsWith('/') ? candidate : null;
    } catch {
      timeoutPath = null;
    } finally {
      stopCapture();
      outputBuffer = '';
    }

    console.log('[WebVM] CheerpX ready', timeoutPath ? `(timeout: ${timeoutPath})` : '(no timeout binary)');
  })().catch((error) => {
    initPromise = null;
    cx = null;
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[WebVM] Initialization failed:', msg);
    throw new Error(`Failed to initialize WebVM: ${msg}`);
  });

  return initPromise;
}

export function getCX(): any {
  return cx;
}

export function isVMReady(): boolean {
  return cx !== null;
}

async function execute(
  command: string,
  args: string[],
  options: { timeout?: number; cwd?: string }
): Promise<CommandResult> {
  if (!cx) {
    throw new Error('WebVM not initialized');
  }

  const { timeout = DEFAULT_TIMEOUT, cwd = '/root' } = options;
  const startTime = Date.now();

  let fileName = command;
  if (!fileName.startsWith('/')) {
    fileName =
      command === 'sh' ? '/bin/sh' : command === 'bash' ? '/bin/bash' : `/bin/${command}`;
  }

  beginCapture();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const seconds = Math.max(1, Math.ceil(timeout / 1000));
    const runFile = timeoutPath || fileName;
    const runArgs = timeoutPath
      ? ['-k', '2', String(seconds), fileName, ...args]
      : args;

    // CheerpX defaults to an unprivileged uid, but this course is about system
    // administration and every task works in /root. The VM is a sandbox inside
    // the student's browser, so running the shell as root is both expected and
    // safe. Without this, even `touch /root/x` fails with permission denied.
    // CheerpX does not supply HOME/USER/TERM, so `cd ~` and clear need these.
    const runPromise = cx.run(runFile, runArgs, {
      cwd,
      uid: 0,
      gid: 0,
      env: [
        'HOME=/root',
        'USER=root',
        'LOGNAME=root',
        'SHELL=/bin/sh',
        'TERM=xterm-256color',
        'LANG=C.UTF-8',
        'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'
      ]
    });
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Command timed out after ${timeout}ms`)), timeout + 5000);
    });

    const result = await Promise.race([runPromise, timeoutPromise]);
    const status = typeof result?.status === 'number' ? result.status : 0;

    if (status === 124 || status === 137) {
      stopCapture();
      return {
        exitCode: status,
        stdout: outputBuffer,
        stderr: `Command timed out after ${timeout}ms`,
        duration: Date.now() - startTime
      };
    }

    return {
      exitCode: status,
      stdout: outputBuffer,
      stderr: '',
      duration: Date.now() - startTime
    };
  } catch (error) {
    stopCapture();
    // Let a killed process flush its final output before the next command
    // starts using the shared console stream.
    await new Promise((resolve) => setTimeout(resolve, 100));
    return {
      exitCode: -1,
      stdout: outputBuffer,
      stderr: error instanceof Error ? error.message : String(error),
      duration: Date.now() - startTime
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Run a command in the VM. Commands are serialised because CheerpX exposes a
 * single console stream that the output of each process is captured from.
 */
export function runCommand(
  command: string,
  args: string[] = [],
  options: { timeout?: number; cwd?: string } = {}
): Promise<CommandResult> {
  const result = commandQueue.then(() => execute(command, args, options));
  commandQueue = result.catch(() => undefined);
  return result;
}

export async function runShellScript(
  script: string,
  options: { timeout?: number; cwd?: string } = {}
): Promise<CommandResult> {
  return runCommand('sh', ['-c', script], options);
}

export async function writeFile(path: string, content: string): Promise<CommandResult> {
  const quotedPath = `'${path.replace(/'/g, `'\\''`)}'`;
  return runShellScript(
    `cat > ${quotedPath} << 'LINUXADMIN_EOF'\n${content}\nLINUXADMIN_EOF`
  );
}

export async function readFile(path: string): Promise<CommandResult> {
  return runShellScript(`cat '${path.replace(/'/g, `'\\''`)}' 2>/dev/null`);
}

export async function fileExists(path: string): Promise<boolean> {
  const result = await runShellScript(
    `test -f '${path.replace(/'/g, `'\\''`)}' && echo 'EXISTS' || echo 'NOT_FOUND'`
  );
  return result.stdout.includes('EXISTS');
}

export async function dirExists(path: string): Promise<boolean> {
  const result = await runShellScript(
    `test -d '${path.replace(/'/g, `'\\''`)}' && echo 'EXISTS' || echo 'NOT_FOUND'`
  );
  return result.stdout.includes('EXISTS');
}

export function getVMStatus(): VMState {
  if (cx) return { status: 'ready' };
  if (initPromise) return { status: 'initializing' };
  return { status: 'idle' };
}
