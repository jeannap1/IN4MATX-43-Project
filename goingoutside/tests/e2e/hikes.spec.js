const { test, expect } = require('@playwright/test');
const { gotoApp } = require('./_helpers');

test.beforeEach(async ({ page, baseURL }) => {
  await gotoApp(page, baseURL);
});

test('Find Hikes page lists trails ranked by match', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  await expect(page.locator('#hikes.active')).toBeVisible();
  // Default radius is 25mi → multiple OC trails should be present.
  await expect(page.locator('.hike-card')).toHaveCount(await page.locator('.hike-card').count());
  expect(await page.locator('.hike-card').count()).toBeGreaterThan(5);
  // Sort=Best match shows percentage badges.
  await expect(page.locator('.hike-match').first()).toBeVisible();
});

test('search filter narrows the list', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  const before = await page.locator('.hike-card').count();
  await page.fill('#hike-search', 'quail');
  const after = await page.locator('.hike-card').count();
  expect(after).toBeLessThan(before);
  await expect(page.locator('.hike-card')).toHaveCount(1);
  await expect(page.locator('.hike-card-name')).toHaveText(/Quail Hill/);
});

test('radius = Any shows all 30 trails', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  await page.selectOption('#hike-radius', '9999');
  expect(await page.locator('.hike-card').count()).toBeGreaterThanOrEqual(30);
});

test('empty search shows the friendly empty state, not a blank screen', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  await page.fill('#hike-search', 'zzzzzzz');
  await expect(page.locator('.hikes-empty')).toBeVisible();
  expect(await page.locator('.hike-card').count()).toBe(0);
});

test('clicking a hike card opens the trail modal with stats and tags', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  await page.locator('.hike-card').first().click();
  await expect(page.locator('#trail-modal.open')).toBeVisible();
  await expect(page.locator('#trail-modal-name')).not.toBeEmpty();
  await expect(page.locator('#trail-modal-stats .hike-stat')).toHaveCount(4);
});

test('Start hike from modal → planning page shows the trail header', async ({ page }) => {
  await page.click('button:has-text("Find Hikes")');
  await page.locator('.hike-card').first().click();
  await page.click('#trail-modal button:has-text("Start hike")');
  await expect(page.locator('#hike.active')).toBeVisible();
  await expect(page.locator('#hike-trail-name')).not.toHaveText('Pick a trail');
  await expect(page.locator('#hike-trail-meta')).not.toBeEmpty();
});

test('sidebar shows real trails and selecting one drives the hike page', async ({ page }) => {
  const sidebarRows = page.locator('#sidebar-hikes .hike-item');
  await expect(sidebarRows.first()).toBeVisible();
  const firstName = (await sidebarRows.first().locator('.hike-item-name').textContent())?.trim();
  await sidebarRows.first().click();
  await expect(page.locator('#hike.active')).toBeVisible();
  await expect(page.locator('#hike-trail-name')).toHaveText(firstName || /./);
});

test('+ New Hike on the dashboard routes into the picker', async ({ page }) => {
  await page.click('button:has-text("+ New Hike")');
  await expect(page.locator('#hikes.active')).toBeVisible();
});
