import '@streamhub/ui-stencil';
import '@streamhub/ui-tokens/src/index.css';
import './styles/watchlist.css';
import { bootstrapApp } from '@streamhub/store';
import App from './App.svelte';

// Bootstrap shared store for standalone mode
bootstrapApp().catch(console.error);

const app = new App({ target: document.getElementById('root')! });
export default app;
