/**
 * Bootstrap the shared Nano Stores on app startup.
 * Runs once (fire-and-forget). The UI responds to the isBootstrapping flag
 * to show a loading state while data is being fetched.
 */
import { bootstrapApp } from '@streamhub/store';

bootstrapApp().catch(err => {
  console.error('[StreamHub] Bootstrap failed:', err);
});
