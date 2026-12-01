import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/manrope';
import './index.css';
import App from './App';
import { ConsentProvider } from './lib/consent';

// Standard: saubere URLs (BrowserRouter). Für Vorschau-Umgebungen ohne
// Server-Fallback lässt sich per VITE_ROUTER auf hash/memory umstellen.
const mode = import.meta.env.VITE_ROUTER ?? 'browser';
const Router = mode === 'hash' ? HashRouter : mode === 'memory' ? MemoryRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <ConsentProvider>
        <App />
      </ConsentProvider>
    </Router>
  </React.StrictMode>,
);
