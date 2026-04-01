import '@streamhub/ui-stencil/loader';
import '@streamhub/ui-tokens/src/index.css';
import { bootstrapApp, initMfeBridge } from '@streamhub/store';
import './app-root.js';
import './pages/profile-page.js';
import './components/profile-card.js';
import './components/preference-editor.js';

// Bootstrap shared data and auto-select profile 1 for standalone dev.
// When running inside the shell, SH_INIT overrides this profile choice.
bootstrapApp({ autoSelectProfileId: 1 }).catch(err => {
  console.error('[profile-lit] Bootstrap failed:', err);
});

// Wire postMessage bridge so the shell can push profile context.
initMfeBridge();
