import type { Page } from '@playwright/test';

/**
 * Shared page-object helpers for StreamHub E2E tests.
 *
 * These wrap common navigation and assertion patterns so individual spec
 * files stay focused on the user flow being tested rather than selector
 * details.
 */

export class ProfileSelectionPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  /** Click a profile tile by the visible profile name. */
  async selectProfile(name: string) {
    await this.page
      .getByRole('button', { name: new RegExp(`select profile: ${name}`, 'i') })
      .click();
  }

  tile(name: string) {
    return this.page.getByRole('button', { name: new RegExp(`select profile: ${name}`, 'i') });
  }

  get headline() {
    return this.page.getByRole('heading', { name: "Who's watching?" });
  }
}

export class HomePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/home');
  }

  get heroBanner() {
    return this.page.locator('[data-testid="hero-banner"]');
  }

  get heroTitle() {
    return this.page.locator('[data-testid="hero-banner"] h1');
  }

  get playButton() {
    // AppButton emits buttonClick; in E2E we click the app-button element
    return this.heroBanner.locator('app-button').first();
  }

  get myListButton() {
    return this.heroBanner.locator('app-button').nth(1);
  }

  contentRow(label: string) {
    return this.page.getByRole('region', { name: label });
  }

  get contentRows() {
    return this.page.locator('[data-testid="content-row"]');
  }
}

export class BrowsePage {
  constructor(private page: Page) {}

  async goto() {
    // Use SPA navigation so nanostores state (profile, caches) is preserved
    await this.page.getByRole('link', { name: 'Browse', exact: true }).click();
    await this.page.waitForURL('**/browse');
  }

  get searchInput() {
    return this.page.getByRole('searchbox');
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    // React fallback BrowsePage re-renders on URL param change; Angular one uses input event
    await this.searchInput.dispatchEvent('input');
  }

  get mediaCards() {
    return this.page.locator('media-card');
  }

  get emptyState() {
    return this.page.getByText(/no titles/i).or(this.page.getByText(/no results/i));
  }
}

export class WatchlistPage {
  constructor(private page: Page) {}

  async goto() {
    // Use SPA navigation so nanostores state (profile, caches) is preserved
    await this.page.getByRole('link', { name: 'My List', exact: true }).click();
    await this.page.waitForURL('**/watchlist');
  }

  get heading() {
    return this.page.getByRole('heading', { name: /my list/i });
  }

  get mediaCards() {
    return this.page.locator('media-card');
  }

  get emptyMessage() {
    return this.page.getByText(/your list is empty/i);
  }
}

export class PlayerPage {
  constructor(private page: Page) {}

  async gotoSlug(slug: string) {
    await this.page.goto(`/player/${slug}`);
  }

  get playerSurface() {
    return this.page.locator('.player-surface, .player-view');
  }
}

export class AppNav {
  constructor(private page: Page) {}

  async clickHome() {
    await this.page.getByRole('link', { name: 'Home', exact: true }).click();
  }

  async clickBrowse() {
    await this.page.getByRole('link', { name: 'Browse', exact: true }).click();
  }

  async clickMyList() {
    await this.page.getByRole('link', { name: 'My List', exact: true }).click();
  }
}

/** Select a profile and wait for the home page to be visible. */
export async function selectProfileAndGoHome(page: Page, profileName: string) {
  const profilePage = new ProfileSelectionPage(page);
  await profilePage.goto();
  await profilePage.selectProfile(profileName);
  await page.waitForURL('**/home');
}
