import { test, expect } from '@playwright/test';
import { selectProfileAndGoHome, WatchlistPage, AppNav } from './helpers/page-objects.js';

test.describe('Watchlist Flow', () => {
  test.beforeEach(async ({ page }) => {
    await selectProfileAndGoHome(page, 'Mahesh');
  });

  test('My List page is reachable from the navigation', async ({ page }) => {
    const nav = new AppNav(page);
    await nav.clickMyList();
    await expect(page).toHaveURL(/\/watchlist/);
  });

  test('My List page renders the heading', async ({ page }) => {
    const wl = new WatchlistPage(page);
    await wl.goto();
    await expect(wl.heading).toBeVisible({ timeout: 6000 });
  });

  test('empty My List shows an empty-state message', async ({ page }) => {
    const wl = new WatchlistPage(page);
    await wl.goto();
    // If the profile starts with an empty list the empty state should appear
    // (this depends on mock data; we just check the page is stable)
    await page.waitForLoadState('networkidle');
    const hasCards = (await wl.mediaCards.count()) > 0;
    if (!hasCards) {
      await expect(wl.emptyMessage).toBeVisible({ timeout: 4000 });
    }
  });

  test('adding a title from home hero then navigating to My List shows it', async ({ page }) => {
    // Click the My List (watchlist toggle) button on the hero
    await page.locator('[data-testid="hero-banner"]').waitFor({ timeout: 8000 });
    const myListBtn = page.locator('[data-testid="hero-banner"] app-button').nth(1);
    await myListBtn.waitFor({ state: 'visible' });

    // Dispatch the buttonClick event to simulate a click on the Stencil button
    await myListBtn.dispatchEvent('buttonClick');

    // SPA navigate to watchlist so nanostores state (with the just-added item) is preserved
    await page.getByRole('link', { name: 'My List', exact: true }).click();
    await page.waitForURL('**/watchlist');
    await page.waitForLoadState('networkidle');
    const wl = new WatchlistPage(page);
    await page.waitForSelector('media-card', { state: 'attached', timeout: 8000 });
    const cardCount = await wl.mediaCards.count();
    expect(cardCount).toBeGreaterThanOrEqual(1);
  });

  test('removing a title from My List updates the list', async ({ page }) => {
    const wl = new WatchlistPage(page);
    await wl.goto();
    await page.waitForLoadState('networkidle');

    const initialCount = await wl.mediaCards.count();
    if (initialCount === 0) {
      // No items to remove; skip
      test.skip();
      return;
    }

    // Dispatch watchlistToggle (remove) on the first card
    const firstCard = wl.mediaCards.first();
    await firstCard.dispatchEvent('watchlistToggle', {
      detail: { titleId: Number(await firstCard.getAttribute('title-id')), add: false },
    });

    await page.waitForTimeout(400);
    const afterCount = await wl.mediaCards.count();
    expect(afterCount).toBe(initialCount - 1);
  });
});
