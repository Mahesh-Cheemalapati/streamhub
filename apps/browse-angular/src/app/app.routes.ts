import { ApplicationConfig } from '@angular/core';
import { Routes, provideRouter } from '@angular/router';
import { BrowsePageComponent } from './pages/browse-page/browse-page.component';

const routes: Routes = [
  { path: '', redirectTo: 'browse', pathMatch: 'full' },
  { path: 'browse', component: BrowsePageComponent },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
