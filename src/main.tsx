import React from 'react';
import ReactDOM from 'react-dom/client';
import WebApp from '@twa-dev/sdk';
import App from './App';
import './App.css';

try {
  WebApp.ready();
  WebApp.expand();
} catch {
  // В обычном браузере вне Telegram SDK может не понадобиться
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);