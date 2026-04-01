import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.routes';
import { bootstrapApp, initMfeBridge } from '@streamhub/store';
import '@streamhub/ui-stencil';

// Load shared platform data (titles, profiles, rows) and auto-select profile 1
// for standalone dev mode. When running inside the shell, SH_INIT overrides this.
bootstrapApp({ autoSelectProfileId: 1 }).catch(console.error);

// Wire up postMessage bridge so the shell can push profile context and receive
// navigation / watchlist-change events.
initMfeBridge();

bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err));
