/**
 * @streamhub/ui-vue
 *
 * Vue 3 integration for StreamHub Stencil web components.
 *
 * Exports a Vue plugin that:
 *  1. Registers the Stencil custom elements via side-effect import
 *  2. Configures Vue's compiler to treat Stencil tag names as custom elements,
 *     preventing "Unknown custom element" warnings in the console
 *
 * Usage in main.ts:
 *   import { StreamHubUiPlugin } from '@streamhub/ui-vue';
 *   app.use(StreamHubUiPlugin);
 */

import type { App } from 'vue';

// Registers all StreamHub custom elements as a side effect
import '@streamhub/ui-stencil';

const STREAMHUB_ELEMENT_TAGS = new Set([
  'app-button',
  'media-card',
  'app-badge',
  'loading-skeleton',
  'row-title',
]);

export const StreamHubUiPlugin = {
  install(app: App) {
    // Ensure compilerOptions exists (it may not in production builds)
    app.config.compilerOptions ??= {};

    const existingIsCustomElement = app.config.compilerOptions.isCustomElement;

    app.config.compilerOptions.isCustomElement = (tag: string): boolean => {
      if (STREAMHUB_ELEMENT_TAGS.has(tag)) return true;
      return existingIsCustomElement ? existingIsCustomElement(tag) : false;
    };
  },
};

export type { App };
