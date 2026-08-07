import { createGame, destroyGame } from './game';

function showBootError(message: string): void {
  const el = document.getElementById('boot-error');
  if (el) {
    el.textContent = message;
    el.style.display = 'block';
  }
  console.error('[Boom]', message);
}

window.addEventListener('error', (event) => {
  showBootError(`加载错误: ${event.message}`);
});

window.addEventListener('unhandledrejection', (event) => {
  showBootError(`运行错误: ${String(event.reason)}`);
});

try {
  createGame();
} catch (err) {
  showBootError(err instanceof Error ? err.message : String(err));
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    destroyGame();
  });
}
