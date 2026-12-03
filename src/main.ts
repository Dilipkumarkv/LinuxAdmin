import './app.css';
import App from './App.svelte';

const app = new App({
  target: document.getElementById('app')!,
  props: {}
});

export default app;

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then((registration) => {
    registration.update();
  });
}
