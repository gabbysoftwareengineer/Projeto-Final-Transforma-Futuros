import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const originalFetch = window.fetch.bind(window);
try {
  Object.defineProperty(window, 'fetch', {
    value: async (input: RequestInfo | URL, init?: RequestInit) => {
      const email = localStorage.getItem('user_email');
      let isApi = false;
      if (typeof input === 'string') {
        isApi = input.startsWith('/api/');
      } else if (input instanceof URL) {
        isApi = input.pathname.startsWith('/api/');
      } else if (input && typeof input === 'object' && 'url' in input) {
        isApi = (input as any).url?.includes('/api/');
      }

      if (email && isApi) {
        init = init || {};
        const headers = new Headers(init.headers || {});
        if (!headers.has('x-user-email')) {
          headers.set('x-user-email', email);
        }
        init.headers = headers;
      }
      return originalFetch(input, init);
    },
    writable: true,
    configurable: true
  });
} catch (err) {
  console.error('Error setting up fetch interceptor:', err);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

