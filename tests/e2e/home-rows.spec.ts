import { test, expect } from '@playwright/test';
import { selectProfileAndGoHome, HomePage, AppNav } from './helpers/page-objects.js';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await selectProfileAndGoHome(page, 'Mahesh');
  });

  test('shows the hero banner', async ({ page }) => {
    const home = new HomePage(page);
    await expect(home.heroBanner).toBeVisible({ timeout: 8000 });
  });

  test('hero banner contains a title heading', async ({ page }) => {
    const home = new HomePage(page);
    await home.heroBanner.waitFor({ state: 'visible', timeout: 8000 });
    await expect(home.heroTitle).toBeVisible();
    const text = await home.heroTitle.textContent();
    expect(text).toBeTruthy();
  });

  test('hero banner has a Play button', async ({ page }) => {
    const home = new HomePage(page);
    await home.heroBanner.waitFor({ state: 'visible', timeout: 8000 });
    // AppButton renders as <app-button>
    const buttons = home.heroBanner.locator('app-button');
    await expect(buttons.first()).toBeVisible();
  });

  test('hero banner has a My List button', async ({ page }) => {
    const home = new HomePage(page);
    await home.heroBanner.waitFor({ state: 'visible', timeout: 8000 });
    // Second app-button in the hero is My List
    await expect(home.heroBanner.locator('app-button').nth(1)).toBeVisible();
  });

  test('content rows are visible below the hero', async ({ page }) => {
    await page.waitForSelector('[data-testid="content-row"]', { timeout: 8000 });
    const rows = page.locator('[data-testid="content-row"]');
    await expect(rows.first()).toBeVisible();
  });

  test('content rows contain media cards', async ({ page }) => {
    // media-card is a Stencil web component — wait for DOM attachment, not visual hydration
    await page.waitForSelector('media-card', { state: 'attached', timeout: 10000 });
    const cards = page.locator('media-card');
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('main navigation is visible', async ({ page }) => {
    const nav = new AppNav(page);
    // exact: true avoids matching the logo link whose aria-label also contains "home"
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Browse', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'My List', exact: true })).toBeVisible();
    void nav; // consumed via page
  });

  test('home does not automatically navigate to /player or /watchlist', async ({ page }) => {
    await expect(page).toHaveURL(/\/home/);
    await expect(page).not.toHaveURL(/\/player/);
    await expect(page).not.toHaveURL(/\/watchlist/);
  });
});
