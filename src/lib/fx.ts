import { get } from 'svelte/store';
import { prefersReducedMotion, uiSettings } from './ui';

type EffectKind = 'sound' | 'confetti';

function effectEnabled(kind: EffectKind): boolean {
  const settings = get(uiSettings);
  if (!settings.animations || prefersReducedMotion()) return false;
  return kind === 'sound' ? settings.sound : settings.confetti;
}

let audioContext: AudioContext | null = null;

function tone(frequency: number, duration: number, type: OscillatorType, gainValue: number): void {
  if (typeof window === 'undefined') return;
  try {
    if (!audioContext) {
      const Context = window.AudioContext || (window as any).webkitAudioContext;
      if (!Context) return;
      audioContext = new Context();
    }
    if (audioContext.state === 'suspended') void audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch {
    // Audio is a cosmetic effect; never let it break a check result.
  }
}

function accentColor(): string {
  if (typeof window === 'undefined') return '#00d4aa';
  const value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  return value || '#00d4aa';
}

function confettiBurst(): void {
  if (typeof document === 'undefined') return;

  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  layer.setAttribute('aria-hidden', 'true');

  const colors = [accentColor(), '#a78bfa', '#fbbf24', '#22d3ee', '#ff4d6a', '#e8eaed'];
  for (let index = 0; index < 90; index++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.setProperty('--x', `${Math.random() * 100}vw`);
    piece.style.setProperty('--dx', `${(Math.random() - 0.5) * 40}vw`);
    piece.style.setProperty('--w', `${6 + Math.random() * 6}px`);
    piece.style.setProperty('--h', `${8 + Math.random() * 8}px`);
    piece.style.setProperty('--c', colors[index % colors.length]);
    piece.style.setProperty('--r', `${Math.random() * 360}deg`);
    piece.style.setProperty('--d', `${900 + Math.random() * 800}ms`);
    layer.appendChild(piece);
  }

  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1900);
}

export function playSuccessFx(): void {
  if (effectEnabled('sound')) tone(880, 0.09, 'sine', 0.035);
  if (effectEnabled('confetti')) confettiBurst();
}

export function playFailFx(): void {
  if (effectEnabled('sound')) tone(170, 0.14, 'sawtooth', 0.025);
}
