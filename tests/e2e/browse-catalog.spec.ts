import { test, expect } from '@playwright/test';
import { selectProfileAndGoHome, BrowsePage, AppNav } from './helpers/page-objects.js';

test.describe('Browse Catalog', () => {
  test.beforeEach(async ({ page }) => {
    await selectProfileAndGoHome(page, 'Mahesh');
  });

  test('navigates to /browse via the nav link', async ({ page }) => {
    const nav = new AppNav(page);
    await nav.clickBrowse();
    await expect(page).toHaveURL(/\/browse/);
  });

  test('browse page renders media cards', async ({ page }) => {
    const browse = new BrowsePage(page);
    await browse.goto();
    // media-card is a Stencil web component — wait for DOM attachment, not visual hydration
    await page.waitForSelector('media-card', { state: 'attached', timeout: 10000 });
    expect(await browse.mediaCards.count()).toBeGreaterThan(0);
  });

  test('browse page shows category sections or a grid', async ({ page }) => {
    // Use SPA navigation so nanostores state is preserved
    await page.getByRole('link', { name: 'Browse', exact: true }).click();
    await page.waitForURL('**/browse');
    await page.waitForSelector('media-card', { state: 'attached', timeout: 10000 });
    const cardCount = await page.locator('media-card').count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('media cards render even when poster images are missing (fallback gradient)', async ({ page }) => {
    await page.getByRole('link', { name: 'Browse', exact: true }).click();
    await page.waitForURL('**/browse');
    await page.waitForSelector('media-card', { state: 'attached', timeout: 10000 });
    const firstCard = page.locator('media-card').first();
    // The card should have a fallback-gradient attribute set by React before Stencil hydrates
    const gradient = await firstCard.getAttribute('fallback-gradient');
    expect(gradient).toBeTruthy();
  });
});
