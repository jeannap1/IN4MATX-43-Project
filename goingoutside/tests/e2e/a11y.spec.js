// Accessibility checks via axe-core. Scan each main page and report violations.
// We assert on critical+serious only — color contrast on dark UI is best-effort.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { gotoApp } = require('./_helpers');

const pages = [
  { name: 'dashboard', open: async () => {} },
  { name: 'hikes',     open: async (p) => p.click('button:has-text("Find Hikes")') },
  { name: 'contacts',  open: async (p) => p.click('button:has-text("Contact")') },
  { name: 'profile',   open: async (p) => p.click('button:has-text("⚙ My profile")') },
];

for (const { name, open } of pages) {
  test(`a11y: ${name} page has no critical/serious violations`, async ({ page, baseURL }) => {
    await gotoApp(page, baseURL);
    await open(page);
    await page.waitForTimeout(200); // let render settle

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const blocking = results.violations.filter((v) =>
      v.impact === 'critical' || v.impact === 'serious',
    );
    if (blocking.length) {
      // Useful failure message — names the rules that broke.
      console.error(JSON.stringify(blocking.map((v) => ({
        id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length,
      })), null, 2));
    }
    expect(blocking).toEqual([]);
  });
}
