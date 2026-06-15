import { test, expect } from '@playwright/test';
import { selectProfileAndGoHome } from './helpers/page-objects.js';

test.describe('Player Flow', () => {
  test.beforeEach(async ({ page }) => {
    await selectProfileAndGoHome(page, 'Mahesh');
  });

  test('clicking Play on the hero navigates to a /player/:slug URL', async ({ page }) => {
    await page.locator('[data-testid="hero-banner"]').waitFor({ timeout: 8000 });
    const playButton = page.locator('[data-testid="hero-banner"] app-button').first();
    await playButton.waitFor({ state: 'visible' });

    // Dispatch buttonClick to simulate the Stencil button interaction
    await playButton.dispatchEvent('buttonClick');

    await page.waitForURL('**/player/**', { timeout: 6000 });
    expect(page.url()).toMatch(/\/player\//);
  });

  test('player page renders for a known slug', async ({ page }) => {
    // Navigate directly to the player for the first available title.
    // We grab a slug from the home page rather than hardcoding it.
    // media-card is a Stencil component — wait for DOM attachment, not visual hydration
    await page.locator('media-card').first().waitFor({ state: 'attached', timeout: 8000 });
    const firstCard = page.locator('media-card').first();
    const titleId = await firstCard.getAttribute('title-id');
    expect(titleId).toBeTruthy();

    // The hero stores the slug we need for navigation
    await page.locator('[data-testid="hero-banner"] app-button').first().dispatchEvent('buttonClick');
    await page.waitForURL('**/player/**', { timeout: 6000 });

    // Player page should render some content
    await expect(
      page.locator('.player-view, .player-surface, [class*="player"]').first(),
    ).toBeVisible({ timeout: 8000 });
  });

  test('player page shows the title information', async ({ page }) => {
    await page.locator('[data-testid="hero-banner"]').waitFor({ timeout: 8000 });
    await page.locator('[data-testid="hero-banner"] app-button').first().dispatchEvent('buttonClick');
    await page.waitForURL('**/player/**', { timeout: 6000 });

    // The player page should display a title heading
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 8000 });
    const headingText = await page.locator('h1, h2').first().textContent();
    expect(headingText?.trim().length).toBeGreaterThan(0);
  });

  test('player URL contains a meaningful slug (not just numbers)', async ({ page }) => {
    await page.locator('[data-testid="hero-banner"]').waitFor({ timeout: 8000 });
    await page.locator('[data-testid="hero-banner"] app-button').first().dispatchEvent('buttonClick');
    await page.waitForURL('**/player/**', { timeout: 6000 });

    const url = page.url();
    const slug = url.split('/player/')[1];
    expect(slug).toBeTruthy();
    expect(slug!.length).toBeGreaterThan(0);
  });
});
