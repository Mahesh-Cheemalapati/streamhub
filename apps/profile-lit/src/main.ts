import '@streamhub/ui-stencil/loader';
import '@streamhub/ui-tokens/src/index.css';
import { bootstrapApp } from '@streamhub/store';
import './app-root.js';
import './pages/profile-page.js';
import './components/profile-card.js';
import './components/preference-editor.js';

bootstrapApp().catch(err => {
  console.error('[profile-lit] Bootstrap failed:', err);
});
