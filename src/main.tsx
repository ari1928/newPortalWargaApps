// Guard against libraries trying to assign to the read-only/getter-only window.fetch or globalThis.fetch in iframe/sandbox environments
try {
  const originalFetch = window.fetch;
  let customFetch = originalFetch;

  Object.defineProperty(window, 'fetch', {
    get() {
      return customFetch;
    },
    set(newValue) {
      customFetch = newValue;
    },
    configurable: true,
    enumerable: true
  });
} catch (e) {
  console.warn("Failed to redefine window.fetch setter, trying globalThis:", e);
  try {
    const originalFetch = globalThis.fetch;
    let customFetch = originalFetch;
    Object.defineProperty(globalThis, 'fetch', {
      get() {
        return customFetch;
      },
      set(newValue) {
        customFetch = newValue;
      },
      configurable: true,
      enumerable: true
    });
  } catch (err) {
    console.warn("Failed to redefine globalThis.fetch setter:", err);
  }
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
