const { test, expect } = require('@playwright/test');
const { gotoApp } = require('./_helpers');

test.beforeEach(async ({ page, baseURL }) => {
  await gotoApp(page, baseURL);
});

test('Contacts page lists all 9 seeded friends', async ({ page }) => {
  await page.click('button:has-text("Contact")');
  await expect(page.locator('#contacts.active')).toBeVisible();
  await expect(page.locator('#friends-list .friend-row')).toHaveCount(9);
});

test('preset friends show no trailing "+" sign next to their name', async ({ page }) => {
  await page.click('button:has-text("Contact")');
  const hangRow = page.locator('#friends-list .friend-row[data-name="Hang Du"]');
  await expect(hangRow).toBeVisible();
  // Button label is just "Hang Du" — no " +"
  await expect(hangRow.locator('button')).toHaveText(/^Hang Du$/);
});

test('clicking mutual badge opens the mutuals popup', async ({ page }) => {
  await page.click('button:has-text("Contact")');
  // Any row that has a badge (some profiles are connected to 0 presets and won't)
  const badge = page.locator('.mutual-badge').first();
  await expect(badge).toBeVisible();
  await badge.click();
  await expect(page.locator('#mutuals-modal.open')).toBeVisible();
  await expect(page.locator('#mutuals-modal-title')).toContainText(/mutual friend/);
  await expect(page.locator('#mutuals-modal-list .mutual-row')).not.toHaveCount(0);
});

test('adding a friend strips the + sign next time the list renders', async ({ page }) => {
  await page.click('button:has-text("Contact")');
  // Abby Sing is seeded but NOT a preset friend, so her row starts with " +".
  const row = page.locator('#friends-list .friend-row[data-name="Abby Sing"]');
  await expect(row.locator('button')).toHaveText('Abby Sing +');
  await row.click();
  await page.click('#friend-modal button.modal-add-btn');
  await page.click('#friend-modal .modal-close');
  // After Add + re-render, the trailing " +" is gone.
  await expect(row.locator('button')).toHaveText('Abby Sing');
});

test('bio rendered as text, not HTML (no script execution)', async ({ page, baseURL }) => {
  // Save an XSS-y bio via the API.
  const xss = '<img src=x onerror="window.__pwned = 1">';
  const put = await page.request.put(baseURL + '/api/profile', { data: { bio: xss } });
  expect(put.ok()).toBe(true);
  // The page caches profile in memory; reload so the new bio is fetched fresh.
  const trailsLoaded = page.waitForResponse(
    (r) => r.url().endsWith('/api/trails') && r.ok(),
  );
  await page.goto(baseURL + '/app');
  await trailsLoaded;
  await page.click('button:has-text("⚙ My profile")');
  await expect(page.locator('#pf-bio')).toHaveValue(xss);
  // If the bio had been treated as HTML anywhere, the onerror handler would
  // have run and set window.__pwned. It shouldn't have.
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
});
