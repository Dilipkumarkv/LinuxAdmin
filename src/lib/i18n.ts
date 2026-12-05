/**
 * The interface ships in English. The syllabus and all technical terms are in
 * English, and keeping one complete locale avoids half-translated screens.
 */

export type Locale = 'en';

export const translations: Record<Locale, Record<string, string>> = {
  en: {
    'app.title': '>_ LinuxAdmin',
    'app.subtitle': 'DTE 25CS41I',
    'app.loading': 'Initializing Linux terminal...',
    'app.downloading': 'Preparing the Debian VM (the first boot downloads the filesystem)',
    'app.tip': 'Tip: Up/Down for history · Ctrl+L clears · Ctrl+Enter runs the check',
    'app.error.title': 'Initialization Error',
    'app.error.retry': 'Retry',
    'app.empty_task': 'This task could not be loaded. Choose another task.',

    'nav.references': 'References',
    'nav.progress': 'Progress',
    'nav.export': 'Export Progress',
    'nav.import': 'Import Progress',
    'nav.reset': 'Reset Progress',
    'nav.settings': 'Settings',

    'progress.title': 'Your Progress',
    'progress.completed': 'completed',
    'progress.tasks': 'tasks completed',
    'progress.week': 'Week',

    'task.week': 'Week',
    'task.lab.terminal': 'Terminal lab',
    'task.lab.design': 'Design lab',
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
    'task.design_notice':
      'This is a design lab. The browser VM cannot run this infrastructure, so your written plan or configuration is checked instead.',

    'terminal.connected': 'Connected',
    'terminal.cheerpx': 'CheerpX Debian',
    'terminal.running': 'Running...',
    'terminal.reset_vm': 'Reset VM',
    'terminal.reset_confirm':
      'Reset the browser VM filesystem? Files you created and installed packages will be deleted. Your lab progress is kept.',
    'terminal.copy': 'Copy output',
    'terminal.clear': 'Clear terminal',
    'terminal.copied': 'Copied!',

    'settings.title': 'Settings',
    'settings.appearance': 'Appearance',
    'settings.accent': 'Accent color',
    'settings.effects': 'Effects',
    'settings.animations': 'Animations',
    'settings.sound': 'Sound',
    'settings.confetti': 'Confetti',
    'settings.actions': 'Actions',
    'settings.reset_vm': 'Reset VM',
    'settings.reset_progress': 'Reset progress',
    'settings.reset_progress_confirm':
      'Delete all local lab progress, terminal history, and settings? This cannot be undone.',
    'settings.close': 'Close',
    'settings.on': 'On',
    'settings.off': 'Off',

    'stats.level': 'Level {level}',
    'stats.xp': '{xp} XP',
    'stats.streak': '{streak}-day streak',
    'stats.streak_none': 'Start a streak',

    'reference.title': 'Command Reference',
    'reference.none': 'No references for this task',
    'reference.error': 'Reference unavailable',
    'reference.load_error': 'This reference could not be found in the bundled content.',

    'difficulty.easy': 'EASY',
    'difficulty.medium': 'MEDIUM',
    'difficulty.hard': 'HARD',

    'time.minutes': 'min'
  }
};

let currentLocale: Locale = 'en';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: string, params?: Record<string, string>): string {
  let text = translations[currentLocale][key] ?? translations.en[key] ?? key;

  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), value);
    }
  }

  return text;
}

export function getAvailableLocales(): Locale[] {
  return Object.keys(translations) as Locale[];
}
