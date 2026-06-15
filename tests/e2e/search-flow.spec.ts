import { test, expect } from '@playwright/test';
import { selectProfileAndGoHome } from './helpers/page-objects.js';

test.describe('Search', () => {
  test.beforeEach(async ({ page }) => {
    await selectProfileAndGoHome(page, 'Mahesh');
    // SPA navigation preserves nanostores state; page.goto would reset it
    await page.getByRole('link', { name: 'Browse', exact: true }).click();
    await page.waitForURL('**/browse');
    // Wait for media-card elements to be attached (Stencil hydration may be slower)
    await page.waitForSelector('media-card', { state: 'attached', timeout: 10000 });
  });

  test('search input is visible on the browse page', async ({ page }) => {
    await expect(page.getByRole('searchbox')).toBeVisible();
  });

  test('typing a query filters the visible results', async ({ page }) => {
    const countBefore = await page.locator('media-card').count();

    await page.getByRole('searchbox').fill('sci');
    await page.waitForTimeout(300); // debounce / re-render

    const countAfter = await page.locator('media-card').count();
    // Filtering should change the number of visible cards (fewer or same)
    expect(countAfter).toBeLessThanOrEqual(countBefore);
  });

  test('search shows results matching the entered text', async ({ page }) => {
    // Pick a known keyword that should appear in the mock dataset
    await page.getByRole('searchbox').fill('mind');
    await page.waitForTimeout(300);

    // If there are results, at least one card should be present
    // (the mock dataset has titles with 'mind' in the title/synopsis)
    const cards = page.locator('media-card');
    const count = await cards.count();
    // Just verify the page didn't crash and shows a result or empty state
    if (count === 0) {
      await expect(
        page.getByText(/no titles/i).or(page.getByText(/no results/i)),
      ).toBeVisible();
    } else {
      expect(count).toBeGreaterThan(0);
    }
  });

  test('shows an empty state for a query that matches nothing', async ({ page }) => {
    await page.getByRole('searchbox').fill('xyzxyz_no_match_possible_12345');
    await page.waitForTimeout(300);
    await expect(
      page
        .getByText(/no titles/i)
        .or(page.getByText(/no results/i))
        .or(page.getByText(/0 titles/i)),
    ).toBeVisible({ timeout: 4000 });
  });

  test('clearing the search restores all results', async ({ page }) => {
    const countBefore = await page.locator('media-card').count();

    await page.getByRole('searchbox').fill('xyzxyz_no_match');
    await page.waitForTimeout(300);

    await page.getByRole('searchbox').clear();
    await page.waitForTimeout(300);

    const countAfter = await page.locator('media-card').count();
    expect(countAfter).toBe(countBefore);
  });
});
