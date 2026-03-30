/**
 * Bootstrap shared data only (profiles, titles, rows).
 * Profile selection is handled by ProfileSelectionPage — no auto-select here.
 */
import { bootstrapApp } from '@streamhub/store';

bootstrapApp().catch(err => {
  console.error('[StreamHub] Bootstrap failed:', err);
});
