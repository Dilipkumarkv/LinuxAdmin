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
const DEFAULT_TIMEOUT = 60000;

let cx: any = null;
let initPromise: Promise<void> | null = null;
let decoder: TextDecoder | null = null;
let outputBuffer = '';
let commandQueue: Promise<unknown> = Promise.resolve();

export async function initializeVM(): Promise<void> {
  if (cx) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!window.crossOriginIsolated) {
      throw new Error(
        'The virtual machine needs cross-origin isolation. Reload the page to finish setup.'
      );
    }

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

    decoder = new TextDecoder('utf-8');
    instance.setCustomConsole((buffer: Uint8Array) => {
      outputBuffer += decoder!.decode(buffer, { stream: true });
    }, 120, 40);

    cx = instance;
    console.log('[WebVM] CheerpX ready');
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
    fileName = command === 'sh' || command === 'bash' ? '/bin/bash' : `/bin/${command}`;
  }

  outputBuffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const runPromise = cx.run(fileName, args, { cwd });
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Command timed out after ${timeout}ms`)), timeout);
    });

    const result = await Promise.race([runPromise, timeoutPromise]);

    return {
      exitCode: typeof result?.status === 'number' ? result.status : 0,
      stdout: outputBuffer,
      stderr: '',
      duration: Date.now() - startTime
    };
  } catch (error) {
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
  return runShellScript(`cat > ${quotedPath} << 'LINUXADMIN_EOF'\n${content}\nLINUXADMIN_EOF`);
}

export async function readFile(path: string): Promise<CommandResult> {
  return runShellScript(`cat '${path.replace(/'/g, `'\\''`)}' 2>/dev/null`);
}

export async function fileExists(path: string): Promise<boolean> {
  const result = await runShellScript(`test -f '${path.replace(/'/g, `'\\''`)}' && echo 'EXISTS' || echo 'NOT_FOUND'`);
  return result.stdout.includes('EXISTS');
}

export async function dirExists(path: string): Promise<boolean> {
  const result = await runShellScript(`test -d '${path.replace(/'/g, `'\\''`)}' && echo 'EXISTS' || echo 'NOT_FOUND'`);
  return result.stdout.includes('EXISTS');
}

export function getVMStatus(): VMState {
  if (cx) return { status: 'ready' };
  if (initPromise) return { status: 'initializing' };
  return { status: 'idle' };
}
