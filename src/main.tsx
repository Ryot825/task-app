import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { TaskProvider } from './store/TaskContext';
import './index.css';

try {
  registerSW({ immediate: true });
} catch {
  // Service Worker が使えない環境（プレビュー等）では無視
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TaskProvider>
      <App />
    </TaskProvider>
  </StrictMode>,
);
