import { runShellScript, fileExists, readFile } from './webvm';

export type CheckType = 
  | 'shell' 
  | 'file-exists' 
  | 'file-content' 
  | 'service-running' 
  | 'port-listening' 
  | 'custom';

export interface CheckConfig {
  type: CheckType;
  script?: string;
  path?: string;
  regex?: string;
  service?: string;
  port?: number;
  protocol?: 'tcp' | 'udp';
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

export async function runCheck(config: CheckConfig): Promise<CheckResult> {
  switch (config.type) {
    case 'shell':
      return runShellCheck(config);
    case 'file-exists':
      return runFileExistsCheck(config);
    case 'file-content':
      return runFileContentCheck(config);
    case 'service-running':
      return runServiceCheck(config);
    case 'port-listening':
      return runPortCheck(config);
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

  const result = await runShellScript(config.script, { timeout: 15000 });
  const passed = result.exitCode === 0 && result.stdout.includes('PASS');
  
  return {
    pass: passed,
    message: passed 
      ? (config.successMessage || 'Check passed!')
      : (config.failureMessage || `Check failed: ${result.stdout || result.stderr}`),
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
      ? (config.successMessage || `File ${config.path} exists`)
      : (config.failureMessage || `File ${config.path} not found`)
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
    const regex = new RegExp(config.regex, 'i');
    passed = regex.test(result.stdout);
  } else {
    passed = result.stdout.trim().length > 0;
  }

  return {
    pass: passed,
    message: passed
      ? (config.successMessage || `File content matches`)
      : (config.failureMessage || `File content does not match expected pattern`),
    details: { stdout: result.stdout }
  };
}

async function runServiceCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.service) {
    return { pass: false, message: 'Service check requires a service name' };
  }

  const result = await runShellScript(`systemctl is-active ${config.service} 2>/dev/null || echo 'inactive'`);
  const isActive = result.stdout.trim() === 'active';

  return {
    pass: isActive,
    message: isActive
      ? (config.successMessage || `Service ${config.service} is running`)
      : (config.failureMessage || `Service ${config.service} is not running`),
    details: { stdout: result.stdout }
  };
}

async function runPortCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.port) {
    return { pass: false, message: 'Port check requires a port number' };
  }

  const proto = config.protocol || 'tcp';
  const result = await runShellScript(`ss -${proto === 'tcp' ? 't' : 'u'}ln | grep -q ":${config.port} " && echo "LISTENING" || echo "NOT_LISTENING"`);
  const listening = result.stdout.includes('LISTENING');

  return {
    pass: listening,
    message: listening
      ? (config.successMessage || `Port ${config.port}/${proto} is listening`)
      : (config.failureMessage || `Port ${config.port}/${proto} is not listening`),
    details: { stdout: result.stdout }
  };
}

async function runCustomCheck(config: CheckConfig): Promise<CheckResult> {
  if (!config.customCheck) {
    return { pass: false, message: 'Custom check requires a customCheck function' };
  }

  try {
    const { getCX } = await import('./webvm');
    const cx = getCX();
    if (!cx) throw new Error('VM not available');
    
    const result = await config.customCheck(cx);
    return {
      pass: result.pass,
      message: result.message,
      details: {}
    };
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
