/**
 * Kannada i18n for LinuxAdmin
 * Technical terms stay in English; UI and explanations in Kannada
 */

export type Locale = 'en' | 'kn';

export const translations: Record<Locale, Record<string, string>> = {
  en: {
    // App
    'app.title': '>_ LinuxAdmin',
    'app.subtitle': 'DTE 25CS41I',
    'app.loading': 'Initializing Linux terminal...',
    'app.downloading': 'Downloading WebVM (~15MB)',
    'app.error.title': 'Initialization Error',
    'app.error.retry': 'Retry',

    // Navigation
    'nav.courses': 'Courses',
    'nav.references': 'References',
    'nav.progress': 'Progress',
    'nav.ai': 'AI Assistant',
    'nav.export': 'Export Progress',
    'nav.import': 'Import Progress',

    // Progress Sidebar
    'progress.title': 'Your Progress',
    'progress.completed': 'completed',
    'progress.of': 'of',
    'progress.tasks': 'tasks completed',
    'progress.week': 'Week',

    // Task Panel
    'task.instructions': 'Instructions',
    'task.references': 'References',
    'task.check': 'Check Solution',
    'task.checking': 'Checking...',
    'task.pass': 'Check Passed',
    'task.fail': 'Check Failed - Try Again',
    'task.run': 'Run Check',
    'task.hint.show': 'Show Hint',
    'task.hint.hide': 'Hide Hint',
    'task.hint.next': 'Next Hint',
    'task.hint.no_more': 'No more hints. Try experimenting!',
    'task.exam_question': 'Exam Question',
    'task.marks': 'marks',
    'task.show_answer': 'Show Model Answer',
    'task.status.not_started': 'Not started',
    'task.status.in_progress': 'In Progress',
    'task.status.completed': 'Completed',
    'task.status.failed': 'Failed',

    // Terminal
    'terminal.connected': 'Connected',
    'terminal.webvm': 'WebVM',

    // Reference Panel
    'reference.title': 'Command Reference',
    'reference.all': 'View All References →',
    'reference.none': 'No references for this task',
    'reference.error': 'Error',
    'reference.load_error': 'Failed to load reference.',

    // AI Assistant
    'ai.title': 'AI Assistant',
    'ai.welcome': 'Hi! I\'m your Linux learning assistant. Ask me for a hint on the current task. I\'ll guide you but won\'t give the answer directly.',
    'ai.placeholder': 'Ask for a hint...',
    'ai.send': 'Send',
    'ai.guidance': 'Hints guide you — they never give the answer.',
    'ai.error': 'Sorry, I couldn\'t get a hint:',
    'ai.limit_daily': 'Daily AI limit reached. Try again tomorrow.',
    'ai.limit_task': 'Maximum hints for this task reached. Try solving with what you have.',

    // Difficulty
    'difficulty.easy': 'EASY',
    'difficulty.medium': 'MEDIUM',
    'difficulty.hard': 'HARD',

    // Time
    'time.minutes': 'min',

    // Commands (technical terms stay English)
    'cmd.whoami': 'whoami',
    'cmd.pwd': 'pwd',
    'cmd.ls': 'ls',
    'cmd.cd': 'cd',
    'cmd.cat': 'cat',
    'cmd.echo': 'echo',
    'cmd.mkdir': 'mkdir',
    'cmd.cp': 'cp',
    'cmd.mv': 'mv',
    'cmd.rm': 'rm',
    'cmd.grep': 'grep',
    'cmd.find': 'find',
    'cmd.chmod': 'chmod',
    'cmd.chown': 'chown',
    'cmd.systemctl': 'systemctl',
    'cmd.apt': 'apt',
    'cmd.ssh': 'ssh',
    'cmd.scp': 'scp',
    'cmd.rsync': 'rsync',
    'cmd.cron': 'cron',
    'cmd.journalctl': 'journalctl',
    'cmd.ip': 'ip',
    'cmd.ping': 'ping',
    'cmd.top': 'top',
    'cmd.ps': 'ps',
    'cmd.kill': 'kill',
    'cmd.df': 'df',
    'cmd.du': 'du',
    'cmd.free': 'free',
    'cmd.lvm': 'lvm',
    'cmd.raid': 'mdadm',
    'cmd.fail2ban': 'fail2ban',
    'cmd.ufw': 'ufw',
    'cmd.nginx': 'nginx',
    'cmd.mysql': 'mysql',

    // File paths
    'path.root': '/root',
    'path.etc': '/etc',
    'path.home': '/home',
    'path.var': '/var',
    'path.bin': '/bin',
    'path.usr': '/usr',
  },

  kn: {
    // App
    'app.title': '>_ LinuxAdmin',
    'app.subtitle': 'DTE 25CS41I',
    'app.loading': 'ಲಿನಕ್ಸ ಟರ್ಮಿನಲ್ ಅನ್ನು ಆರಂಭಿಸಲಾಗುತ್ತಿದೆ...',
    'app.downloading': 'WebVM ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ (~15MB)',
    'app.error.title': 'ಆರಂಭಿಸುವ ದೋಷ',
    'app.error.retry': 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',

    // Navigation
    'nav.courses': 'ಪಾಠಕ್ರಮಗಳು',
    'nav.references': 'ಸಂದರ್ಭಗಳು',
    'nav.progress': 'ಪ್ರಗತಿ',
    'nav.ai': 'AI ಸಹಾಯಕ',
    'nav.export': 'ಪ್ರಗತಿ ರಫ್ತು ಮಾಡಿ',
    'nav.import': 'ಪ್ರಗತಿ ಆಮದು ಮಾಡಿ',

    // Progress Sidebar
    'progress.title': 'ನಿಮ್ಮ ಪ್ರಗತಿ',
    'progress.completed': 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    'progress.of': 'ಮಧ್ಯೆ',
    'progress.tasks': 'ಕಾರ್ಯಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ',
    'progress.week': 'ಸಪ್ತಾಹ',

    // Task Panel
    'task.instructions': 'ಸूಚನೆಗಳು',
    'task.references': 'ಸಂದರ್ಭಗಳು',
    'task.check': 'ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ',
    'task.checking': 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    'task.pass': 'ಪರಿಶೀಲನೆಯು ಯಶಸ್ವಿ',
    'task.fail': 'ಪರಿಶೀಲನೆಯು ವಿಫಲ - ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    'task.run': 'ಪರಿಶೀಲಿಸಿ',
    'task.hint.show': 'ಸೂಚನೆ ತೋರಿಸಿ',
    'task.hint.hide': 'ಸೂಚನೆ ಮರೆಮಾಚಿ',
    'task.hint.next': 'ಮುಂದಿನ ಸೂಚನೆ',
    'task.hint.no_more': 'ಇನ್ನೇние ಸೂಚನೆಗಳು ಇಲ್ಲ. ಸ್ವಯಂ ಪ್ರಯತ್ನಿಸಿ!',
    'task.exam_question': 'ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆ',
    'task.marks': 'ಅಂಕಗಳು',
    'task.show_answer': 'आದರ್ಶ ಉತ್ತರ ತೋರಿಸಿ',
    'task.status.not_started': 'ಆರಂಭವಾಗಿಲ್ಲ',
    'task.status.in_progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'task.status.completed': 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    'task.status.failed': 'ವಿಫಲ',

    // Terminal
    'terminal.connected': 'ಸಂಪರ್ಕicion Sprecher',
    'terminal.webvm': 'WebVM',

    // Reference Panel
    'reference.title': 'ಕಮಾಂಡ್ ಸಂದರ್ಭ',
    'reference.all': 'ಎಲ್ಲಾ ಸಂದರ್ಭಗಳು →',
    'reference.none': 'ಈ ಕಾರ್ಯಕ್ಕಾಗಿ ಯಾವುದೇ ಸಂದರ್ಭಗಳು ಇಲ್ಲ',
    'reference.error': 'ದೋಷ',
    'reference.load_error': 'ಸಂದರ್ಭವನ್ನು ಲೋಡ್ ಮಾಡಲು ವಿಫಲ.',

    // AI Assistant
    'ai.title': 'AI ಸಹಾಯಕ',
    'ai.placeholder': 'ಸೂಚನೆ ಕೇಳಿ...',
    'ai.send': 'ಹilihಿ',
    'ai.guidance': 'ಸೂಚನೆಗಳು ನಿಮಗೆ ಮಾರ್ಗದರ್ಶನ ಮಾಡುತ್ತವೆ — ಉತ್ತರವನ್ನು ಹಾಕುವುದಿಲ್ಲ.',
    'ai.limit_daily': 'ದಿನದ AI मर್ಯಾದೆ ਪੂರೆ हो गई। कल फिर प्रयास करें।',
    'ai.limit_task': 'ಈ ಕಾರ್ಯಕ್ಕಾಗಿ ಸುಲಭ ಸೂಚನೆಗಳು ಮುಕ್ತಾಯವಿಲ್ಲ। जो कुछ आपके पास है उससे हल करने का प्रयास करें।',
    'ai.welcome': 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಲಿನಕ್ಸ ಕಲಿಕೆ ಸಹಾಯಕ. ನಿಮ್ಮ ಕಾರ್ಯಕ್ಕಾಗಿ ಸೂಚನೆ ಕೇಳಿ. ನಾನು ನಿಮಗೆ ಮಾರ್ಗದರ್ಶನ ಮಾಡುತ್ತೇನೆ ಆದರೆ ಉತ್ತರವನ್ನು ನೀಡುವುದಿಲ್ಲ.',
    'ai.error': 'ಕ್ಷಮಿಸಿ, ನಾನು ಸೂಚನೆ ಪಡೆಯಲು ಅಸಮರ್ಥ:',

    // Difficulty
    'difficulty.easy': 'ಸರಳ',
    'difficulty.medium': 'ಮಧ್ಯಮ',
    'difficulty.hard': 'ಕಠಿಣ',

    // Time
    'time.minutes': 'ಮಿನ',

    // Commands (technical terms stay English)
    'cmd.whoami': 'whoami',
    'cmd.pwd': 'pwd',
    'cmd.ls': 'ls',
    'cmd.cd': 'cd',
    'cmd.cat': 'cat',
    'cmd.echo': 'echo',
    'cmd.mkdir': 'mkdir',
    'cmd.cp': 'cp',
    'cmd.mv': 'mv',
    'cmd.rm': 'rm',
    'cmd.grep': 'grep',
    'cmd.find': 'find',
    'cmd.chmod': 'chmod',
    'cmd.chown': 'chown',
    'cmd.systemctl': 'systemctl',
    'cmd.apt': 'apt',
    'cmd.ssh': 'ssh',
    'cmd.scp': 'scp',
    'cmd.rsync': 'rsync',
    'cmd.cron': 'cron',
    'cmd.journalctl': 'journalctl',
    'cmd.ip': 'ip',
    'cmd.ping': 'ping',
    'cmd.top': 'top',
    'cmd.ps': 'ps',
    'cmd.kill': 'kill',
    'cmd.df': 'df',
    'cmd.du': 'du',
    'cmd.free': 'free',
    'cmd.lvm': 'lvm',
    'cmd.raid': 'mdadm',
    'cmd.fail2ban': 'fail2ban',
    'cmd.ufw': 'ufw',
    'cmd.nginx': 'nginx',
    'cmd.mysql': 'mysql',

    // File paths
    'path.root': '/root',
    'path.etc': '/etc',
    'path.home': '/home',
    'path.var': '/var',
    'path.bin': '/bin',
    'path.usr': '/usr',
  },
};

let currentLocale: Locale = 'en';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  localStorage.setItem('linuxadmin_locale', locale);
}

export function getLocale(): Locale {
  if (currentLocale !== 'en') return currentLocale;
  const saved = localStorage.getItem('linuxadmin_locale') as Locale | null;
  if (saved && translations[saved]) {
    currentLocale = saved;
  }
  return currentLocale;
}

export function t(key: string, params?: Record<string, string>): string {
  const locale = getLocale();
  let text = translations[locale][key] || translations.en[key] || key;

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
    });
  }

  return text;
}

export function getAvailableLocales(): Locale[] {
  return Object.keys(translations) as Locale[];
}
