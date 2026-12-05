import { runShellScript, fileExists, readFile, getCX } from './webvm';

export type CheckType = 'shell' | 'file-exists' | 'file-content' | 'custom';

export interface CheckConfig {
  type: CheckType;
  script?: string;
  path?: string;
  regex?: string;
  customCheck?: (vm: any) => Promise<{ pass: boolean; message: string }>;
  successMessage?: string;
  failureMessage?: string;
}

export interface CheckResult {
  pass: boolean;
  message: string;
  details?: {
    stdout?: string;
    stderr?: string;
    exitCode?: number;
  };
}

/**
 * Checks run inside the browser VM. Only checks that can work in CheerpX are
 * supported: no systemd and no listening services are assumed.
 */
export async function runCheck(config: CheckConfig): Promise<CheckResult> {
  switch (config.type) {
    case 'shell':
      return runShellCheck(config);
    case 'file-exists':
      return runFileExistsCheck(config);
    case 'file-content':
      return runFileContentCheck(config);
    case 'custom':
      return runCustomCheck(config);
    default:
      return { pass: false, message: `Unknown check type: ${(config as CheckConfig).type}` };
  }
}

async function runShellCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.script) {
    return { pass: false, message: 'Shell check requires a script' };
  }

  const result = await runShellScript(config.script, { timeout: 15000, cwd: '/root' });
  const passed = result.exitCode === 0 && result.stdout.includes('PASS');

  return {
    pass: passed,
    message: passed
      ? config.successMessage || 'Check passed!'
      : config.failureMessage || `Check failed: ${result.stdout || result.stderr}`,
    details: { stdout: result.stdout, stderr: result.stderr, exitCode: result.exitCode }
  };
}

async function runFileExistsCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.path) {
    return { pass: false, message: 'File-exists check requires a path' };
  }

  const exists = await fileExists(config.path);
  return {
    pass: exists,
    message: exists
      ? config.successMessage || `File ${config.path} exists`
      : config.failureMessage || `File ${config.path} not found`
  };
}

async function runFileContentCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.path) {
    return { pass: false, message: 'File-content check requires a path' };
  }

  const result = await readFile(config.path);
  if (result.exitCode !== 0) {
    return {
      pass: false,
      message: config.failureMessage || `Could not read file ${config.path}`
    };
  }

  let passed = false;
  if (config.regex) {
    try {
      passed = new RegExp(config.regex, 'i').test(result.stdout);
    } catch {
      return { pass: false, message: 'Check configuration has an invalid regular expression' };
    }
  } else {
    passed = result.stdout.trim().length > 0;
  }

  return {
    pass: passed,
    message: passed
      ? config.successMessage || 'File content matches'
      : config.failureMessage || 'File content does not match the expected pattern',
    details: { stdout: result.stdout }
  };
}

async function runCustomCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.customCheck) {
    return { pass: false, message: 'Custom check requires a customCheck function' };
  }

  try {
    const cx = getCX();
    if (!cx) throw new Error('VM not available');

    const result = await config.customCheck(cx);
    return { pass: result.pass, message: result.message, details: {} };
  } catch (error) {
    return {
      pass: false,
      message: `Custom check error: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

export function createCheckFromTask(taskCheck: any): CheckConfig {
  if (typeof taskCheck === 'string') {
    return { type: 'shell', script: taskCheck };
  }
  return taskCheck;
}
