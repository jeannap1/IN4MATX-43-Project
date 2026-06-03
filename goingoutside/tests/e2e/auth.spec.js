const { test, expect } = require('@playwright/test');
const { stubGoogleMaps } = require('./_helpers');

test('unauthenticated visit to /app is gated', async ({ page, baseURL }) => {
  const res = await page.goto(baseURL + '/app');
  // requireAuth returns 401 for the JSON body — Playwright follows it as a
  // request, so we assert on the response status rather than navigation URL.
  expect(res.status()).toBe(401);
});

test('logging in via API + visiting /app loads the dashboard', async ({ page, baseURL }) => {
  await stubGoogleMaps(page);
  const r = await page.request.post(baseURL + '/api/auth/login', {
    data: { identifier: 'demo', password: 'outside123' },
  });
  expect(r.ok()).toBe(true);
  await page.goto(baseURL + '/app');
  await expect(page.locator('#welcome-name')).toBeVisible();
});

test('forged cookie still rejected', async ({ page, baseURL }) => {
  await page.context().addCookies([
    { name: 'go_token', value: 'forged-garbage', url: baseURL },
  ]);
  const res = await page.goto(baseURL + '/app');
  expect(res.status()).toBe(401);
});
