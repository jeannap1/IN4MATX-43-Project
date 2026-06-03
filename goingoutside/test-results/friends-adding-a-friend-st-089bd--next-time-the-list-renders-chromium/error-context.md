# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: friends.spec.js >> adding a friend strips the + sign next time the list renders
- Location: tests/e2e/friends.spec.js:33:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('#friend-modal button.modal-add-btn')
    - locator resolved to <button class="modal-add-btn" onclick="addFriend()">Add</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    55 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - button "← Back" [ref=e4] [cursor=pointer]
    - generic [ref=e5]: JR
    - generic [ref=e6]: Jordan Rivers
    - generic [ref=e7]: New
    - generic [ref=e9]:
      - generic [ref=e10] [cursor=pointer]:
        - img "Abby Sing" [ref=e12]
        - generic [ref=e13]: Hike at 3 tmr?
      - generic [ref=e15] [cursor=pointer]:
        - img "River Novin" [ref=e17]
        - generic [ref=e18]: That works! Irvine Trail sounds good
      - generic [ref=e20] [cursor=pointer]:
        - img "Raymond Klefstad" [ref=e22]
        - generic [ref=e23]: I don't want to proctor today's quiz, there's too many cheaters to expel. Pull the fire alarm and meet me in SSLH 1200 at 12:30 PM this Thursday so we can go hiking!
  - generic [ref=e25]:
    - generic [ref=e26]: Search friend
    - textbox "Username / Name" [ref=e27]
    - generic [ref=e28]:
      - generic [ref=e29]:
        - img "Abby Sing" [ref=e31]
        - button "Abby Sing +" [ref=e32] [cursor=pointer]
        - generic [ref=e33] [cursor=pointer]: 3 mutual friends
      - generic [ref=e34]:
        - img "River Novin" [ref=e36]
        - button "River Novin +" [ref=e37] [cursor=pointer]
        - generic [ref=e38] [cursor=pointer]: 1 mutual friend
      - generic [ref=e39]:
        - img "Trisha Paytas" [ref=e41]
        - button "Trisha Paytas +" [ref=e42] [cursor=pointer]
        - generic [ref=e43] [cursor=pointer]: 1 mutual friend
      - generic [ref=e44]:
        - img "Henry King" [ref=e46]
        - button "Henry King +" [ref=e47] [cursor=pointer]
        - generic [ref=e48] [cursor=pointer]: 3 mutual friends
      - generic [ref=e49]:
        - img "Alex Miller" [ref=e51]
        - button "Alex Miller +" [ref=e52] [cursor=pointer]
        - generic [ref=e53] [cursor=pointer]: 1 mutual friend
      - generic [ref=e54]:
        - img "Pete Teller" [ref=e56]
        - button "Pete Teller +" [ref=e57] [cursor=pointer]
        - generic [ref=e58] [cursor=pointer]: 1 mutual friend
      - generic [ref=e59]:
        - img "Raymond Klefstad" [ref=e61]
        - button "Raymond Klefstad" [ref=e62] [cursor=pointer]
        - generic [ref=e63] [cursor=pointer]: 2 mutual friends
      - generic [ref=e64]:
        - img "Hang Du" [ref=e66]
        - button "Hang Du" [ref=e67] [cursor=pointer]
        - generic [ref=e68] [cursor=pointer]: 2 mutual friends
      - generic [ref=e69]:
        - img "Tung Tung Tung Sahur" [ref=e71]
        - button "Tung Tung Tung Sahur" [ref=e72] [cursor=pointer]
        - generic [ref=e73] [cursor=pointer]: 2 mutual friends
```

# Test source

```ts
  1  | const { test, expect } = require('@playwright/test');
  2  | const { gotoApp } = require('./_helpers');
  3  | 
  4  | test.beforeEach(async ({ page, baseURL }) => {
  5  |   await gotoApp(page, baseURL);
  6  | });
  7  | 
  8  | test('Contacts page lists all 9 seeded friends', async ({ page }) => {
  9  |   await page.click('button:has-text("Contact")');
  10 |   await expect(page.locator('#contacts.active')).toBeVisible();
  11 |   await expect(page.locator('#friends-list .friend-row')).toHaveCount(9);
  12 | });
  13 | 
  14 | test('preset friends show no trailing "+" sign next to their name', async ({ page }) => {
  15 |   await page.click('button:has-text("Contact")');
  16 |   const hangRow = page.locator('#friends-list .friend-row[data-name="Hang Du"]');
  17 |   await expect(hangRow).toBeVisible();
  18 |   // Button label is just "Hang Du" — no " +"
  19 |   await expect(hangRow.locator('button')).toHaveText(/^Hang Du$/);
  20 | });
  21 | 
  22 | test('clicking mutual badge opens the mutuals popup', async ({ page }) => {
  23 |   await page.click('button:has-text("Contact")');
  24 |   // Any row that has a badge (some profiles are connected to 0 presets and won't)
  25 |   const badge = page.locator('.mutual-badge').first();
  26 |   await expect(badge).toBeVisible();
  27 |   await badge.click();
  28 |   await expect(page.locator('#mutuals-modal.open')).toBeVisible();
  29 |   await expect(page.locator('#mutuals-modal-title')).toContainText(/mutual friend/);
  30 |   await expect(page.locator('#mutuals-modal-list .mutual-row')).not.toHaveCount(0);
  31 | });
  32 | 
  33 | test('adding a friend strips the + sign next time the list renders', async ({ page }) => {
  34 |   await page.click('button:has-text("Contact")');
  35 |   // Abby Sing is seeded but NOT a preset friend, so her row starts with " +".
  36 |   const row = page.locator('#friends-list .friend-row[data-name="Abby Sing"]');
  37 |   await expect(row.locator('button')).toHaveText('Abby Sing +');
  38 |   await row.click();
> 39 |   await page.click('#friend-modal button.modal-add-btn');
     |              ^ Error: page.click: Test timeout of 30000ms exceeded.
  40 |   await page.click('#friend-modal .modal-close');
  41 |   // After Add + re-render, the trailing " +" is gone.
  42 |   await expect(row.locator('button')).toHaveText('Abby Sing');
  43 | });
  44 | 
  45 | test('bio rendered as text, not HTML (no script execution)', async ({ page, baseURL }) => {
  46 |   // Save an XSS-y bio via the API.
  47 |   const xss = '<img src=x onerror="window.__pwned = 1">';
  48 |   const put = await page.request.put(baseURL + '/api/profile', { data: { bio: xss } });
  49 |   expect(put.ok()).toBe(true);
  50 |   // The page caches profile in memory; reload so the new bio is fetched fresh.
  51 |   const trailsLoaded = page.waitForResponse(
  52 |     (r) => r.url().endsWith('/api/trails') && r.ok(),
  53 |   );
  54 |   await page.goto(baseURL + '/app');
  55 |   await trailsLoaded;
  56 |   await page.click('button:has-text("⚙ My profile")');
  57 |   await expect(page.locator('#pf-bio')).toHaveValue(xss);
  58 |   // If the bio had been treated as HTML anywhere, the onerror handler would
  59 |   // have run and set window.__pwned. It shouldn't have.
  60 |   expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  61 | });
  62 | 
```