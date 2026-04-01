import '@streamhub/ui-stencil';
import '@streamhub/ui-tokens/src/index.css';
import './styles/watchlist.css';
import { bootstrapApp, initMfeBridge } from '@streamhub/store';
import App from './App.svelte';

// Bootstrap shared platform data and auto-select profile 1 for standalone dev.
// When running inside the shell, SH_INIT overrides this profile choice.
bootstrapApp({ autoSelectProfileId: 1 }).catch(console.error);

// Wire postMessage bridge so the shell can push profile context.
initMfeBridge();

const app = new App({ target: document.getElementById('root')! });
export default app;
