import { test, expect } from '@playwright/test';
import { ProfileSelectionPage } from './helpers/page-objects.js';

test.describe('Profile Selection', () => {
  test('shows the profile selection screen on the root route', async ({ page }) => {
    const selectionPage = new ProfileSelectionPage(page);
    await selectionPage.goto();

    await expect(selectionPage.headline).toBeVisible();
  });

  test('shows the StreamHub logo', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('StreamHub')).toBeVisible();
  });

  test('shows "Who\'s watching?" heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: "Who's watching?" })).toBeVisible();
  });

  test('renders profile tiles after data loads', async ({ page }) => {
    const selectionPage = new ProfileSelectionPage(page);
    await selectionPage.goto();

    // Wait for at least one profile tile to appear (data comes from mock API)
    await expect(
      page.getByRole('button', { name: /select profile/i }).first(),
    ).toBeVisible({ timeout: 8000 });
  });

  test('selecting Mahesh navigates to Home', async ({ page }) => {
    const selectionPage = new ProfileSelectionPage(page);
    await selectionPage.goto();

    await selectionPage.tile('Mahesh').waitFor({ state: 'visible', timeout: 8000 });
    await selectionPage.selectProfile('Mahesh');

    await expect(page).toHaveURL(/\/home/, { timeout: 8000 });
  });

  test('selecting Guest navigates to Home', async ({ page }) => {
    const selectionPage = new ProfileSelectionPage(page);
    await selectionPage.goto();

    await selectionPage.tile('Guest').waitFor({ state: 'visible', timeout: 8000 });
    await selectionPage.selectProfile('Guest');

    await expect(page).toHaveURL(/\/home/, { timeout: 8000 });
  });

  test('profile state persists during in-app navigation back to root', async ({ page }) => {
    // Select a profile — React Router SPA-navigates to /home
    await page.goto('/');
    await page.getByRole('button', { name: /select profile: mahesh/i }).waitFor({ timeout: 8000 });
    await page.getByRole('button', { name: /select profile: mahesh/i }).click();
    await page.waitForURL('**/home');

    // Use browser back (same page session, nanostores state preserved)
    // React Router will immediately redirect / → /home since profile is still active
    await page.goBack();
    await expect(page).toHaveURL(/\/home/, { timeout: 5000 });
  });
});
