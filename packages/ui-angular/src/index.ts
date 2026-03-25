/**
 * @streamhub/ui-angular
 *
 * Angular integration for StreamHub Stencil web components.
 *
 * Exports an Angular module that:
 *  1. Uses CUSTOM_ELEMENTS_SCHEMA to allow Stencil web component tags without warnings
 *  2. Registers Stencil custom elements via side-effect import on module load
 *
 * Usage in a standalone component or NgModule:
 *
 *   // Option A — standalone component
 *   import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
 *   import '@streamhub/ui-angular';
 *   @Component({ schemas: [CUSTOM_ELEMENTS_SCHEMA], ... })
 *
 *   // Option B — NgModule
 *   import { StreamHubUiModule } from '@streamhub/ui-angular';
 *   @NgModule({ imports: [StreamHubUiModule] })
 */

import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

// Registers all StreamHub custom elements as a side effect
import '@streamhub/ui-stencil';

@NgModule({
  imports: [CommonModule],
  exports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StreamHubUiModule {}

export { CUSTOM_ELEMENTS_SCHEMA };
