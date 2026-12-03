import type { CheerpX } from '@leaningtech/cheerpx';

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

let cheerpxModule: typeof CheerpX | null = null;
let cxInstance: any = null;
let vmReady = false;
let initPromise: Promise<void> | null = null;

// Disk image URL - using a minimal Alpine Linux image
const DISK_IMAGE_URL = 'https://github.com/leaningtech/webvm/releases/download/ext2_image/debian_mini_20230519_5022088024.ext2';

export async function initializeVM(memoryMB = 256): Promise<void> {
  if (vmReady && cxInstance) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const { default: CheerpX } = await import('@leaningtech/cheerpx');
      cheerpxModule = CheerpX;

      // Create block device from disk image
      const blockDevice = await CheerpX.HttpBytesDevice.create(DISK_IMAGE_URL);
      const blockCache = await CheerpX.IDBDevice.create('linuxadmin-cache');
      const overlayDevice = await CheerpX.OverlayDevice.create(blockDevice, blockCache);
      const webDevice = await CheerpX.WebDevice.create('');
      const dataDevice = await CheerpX.DataDevice.create();

      const mountPoints = [
        { type: 'ext2', dev: overlayDevice, path: '/' },
        { type: 'dir', dev: webDevice, path: '/web' },
        { type: 'dir', dev: dataDevice, path: '/data' },
        { type: 'devs', path: '/dev' },
        { type: 'devpts', path: '/dev/pts' },
        { type: 'proc', path: '/proc' },
        { type: 'sys', path: '/sys' }
      ];

      cxInstance = await CheerpX.Linux.create({ mounts: mountPoints, memory: memoryMB * 1024 * 1024 });
      vmReady = true;

      // Install basic tools
      await runShellScript('apk update && apk add --no-cache bash coreutils findutils grep sed gawk 2>/dev/null || true');
      
      console.log('[WebVM] Initialized successfully with CheerpX');
    } catch (error) {
      vmReady = false;
      const msg = error instanceof Error ? error.message : String(error);
      console.error('[WebVM] Initialization failed:', msg);
      throw new Error(`Failed to initialize WebVM: ${msg}`);
    }
  })();

  return initPromise;
}

export function getCX(): any {
  return cxInstance;
}

export function isVMReady(): boolean {
  return vmReady && cxInstance !== null;
}

export async function runCommand(
  command: string,
  args: string[] = [],
  options: { timeout?: number; cwd?: string } = {}
): Promise<CommandResult> {
  if (!cxInstance || !vmReady) {
    throw new Error('WebVM not initialized');
  }

  const { timeout = 30000, cwd = '/root' } = options;
  const startTime = Date.now();

  try {
    const result = await Promise.race([
      cxInstance.runCommand({ command, args, cwd }),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Command timeout')), timeout)
      )
    ]);

    return {
      exitCode: result.exitCode,
      stdout: result.stdout ?? '',
      stderr: result.stderr ?? '',
      duration: Date.now() - startTime
    };
  } catch (error) {
    return {
      exitCode: -1,
      stdout: '',
      stderr: error instanceof Error ? error.message : String(error),
      duration: Date.now() - startTime
    };
  }
}

export async function runShellScript(script: string, options: { timeout?: number; cwd?: string } = {}): Promise<CommandResult> {
  return runCommand('sh', ['-c', script], options);
}

export async function writeFile(path: string, content: string): Promise<CommandResult> {
  const escaped = content.replace(/'/g, "'\\''");
  return runShellScript(`cat > '${path}' << 'EOF'\n${content}\nEOF`);
}

export async function readFile(path: string): Promise<CommandResult> {
  return runShellScript(`cat '${path}' 2>/dev/null || echo ''`);
}

export async function fileExists(path: string): Promise<boolean> {
  const result = await runShellScript(`test -f '${path}' && echo 'EXISTS' || echo 'NOT_FOUND'`);
  return result.stdout.includes('EXISTS');
}

export async function dirExists(path: string): Promise<boolean> {
  const result = await runShellScript(`test -d '${path}' && echo 'EXISTS' || echo 'NOT_FOUND'`);
  return result.stdout.includes('EXISTS');
}

export function getVMStatus(): VMState {
  if (!cxInstance) return { status: 'idle' };
  if (!vmReady) return { status: 'initializing' };
  return { status: 'ready' };
}
