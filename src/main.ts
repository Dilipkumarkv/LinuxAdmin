import './app.css';
import App from './App.svelte';
import { initializeVM } from '$lib/webvm';

async function registerIsolationWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  if (window.crossOriginIsolated) return;

  try {
    const base = import.meta.env.BASE_URL;
    await navigator.serviceWorker.register(`${base}coi-serviceworker.js`, { scope: base });

    if (navigator.serviceWorker.controller) {
      if (!sessionStorage.getItem('coi-reload')) {
        sessionStorage.setItem('coi-reload', '1');
        window.location.reload();
      }
      return;
    }

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (window.crossOriginIsolated) return;
      if (sessionStorage.getItem('coi-reload')) return;
      sessionStorage.setItem('coi-reload', '1');
      window.location.reload();
    });
  } catch (error) {
    console.warn('Cross-origin isolation worker failed to register', error);
  }
}

async function start() {
  await registerIsolationWorker();

  const app = new App({
    target: document.getElementById('app')!,
    props: {}
  });

  // Warm the VM while the student reads the first task. The terminal shows
  // its own progress and will reuse the same initialization promise. On the
  // very first visit the isolation worker reloads the page, so warm only when
  // the browser already reports a cross-origin-isolated context.
  if (window.crossOriginIsolated) {
    initializeVM().catch((error) => {
      console.error('[main] VM warm-up failed:', error);
    });
  }

  return app;
}

void start();

export default App;
