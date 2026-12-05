import { get, writable } from 'svelte/store';
import { getSetting, setSetting } from './db';

export type Accent = 'green' | 'violet' | 'amber' | 'cyan';

export interface UiSettings {
  accent: Accent;
  animations: boolean;
  sound: boolean;
  confetti: boolean;
}

export const ACCENTS: Accent[] = ['green', 'violet', 'amber', 'cyan'];

export const ACCENT_COLORS: Record<Accent, string> = {
  green: '#34d399',
  violet: '#e879f9',
  amber: '#fbbf24',
  cyan: '#38bdf8'
};

export const defaultUiSettings: UiSettings = {
  accent: 'green',
  animations: true,
  sound: false,
  confetti: false
};

export const uiSettings = writable<UiSettings>({ ...defaultUiSettings });

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function applyUiSettings(settings: UiSettings): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.accent = settings.accent;
  document.documentElement.classList.toggle(
    'no-effects',
    !settings.animations || prefersReducedMotion()
  );
}

function normalizeAccent(value: unknown): Accent {
  return ACCENTS.includes(value as Accent) ? (value as Accent) : defaultUiSettings.accent;
}

export async function loadUiSettings(): Promise<UiSettings> {
  const [accent, animations, sound, confetti] = await Promise.all([
    getSetting<string>('ui.accent', defaultUiSettings.accent),
    getSetting<boolean>('ui.animations', defaultUiSettings.animations),
    getSetting<boolean>('ui.sound', defaultUiSettings.sound),
    getSetting<boolean>('ui.confetti', defaultUiSettings.confetti)
  ]);

  const settings: UiSettings = {
    accent: normalizeAccent(accent),
    animations: animations !== false,
    sound: sound === true,
    confetti: confetti === true
  };

  uiSettings.set(settings);
  applyUiSettings(settings);
  return settings;
}

export async function updateUiSettings(patch: Partial<UiSettings>): Promise<void> {
  const next: UiSettings = { ...get(uiSettings), ...patch };
  next.accent = normalizeAccent(next.accent);
  uiSettings.set(next);
  applyUiSettings(next);

  await Promise.all(
    (Object.keys(patch) as Array<keyof UiSettings>).map((key) =>
      setSetting(`ui.${key}`, next[key] as string | number | boolean)
    )
  );
}
