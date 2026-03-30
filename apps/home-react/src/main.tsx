import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.js';
import { bootstrapApp } from '@streamhub/store';
import '@streamhub/ui-react';

// Bootstrap with auto-select for standalone dev mode (shell sets profile explicitly)
bootstrapApp({ autoSelectProfileId: 1 }).catch(console.error);

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element #root not found');

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
