import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/about/', '/experience/', '/projects/', '/skills/', '/resume/', '/writing/', '/contact/'];
const AXE_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag2aaa',
  'wcag21a',
  'wcag21aa',
  'wcag21aaa',
  'wcag22aa',
  'wcag22aaa',
  'best-practice',
];

for (const path of PAGES) {
  test.describe(path, () => {
    test('passes axe (WCAG 2.2 AAA tags)', async ({ page }) => {
      await page.goto(path);
      // Open every <details> so hidden content is checked too.
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
      const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      const summary = result.violations.map(v => `${v.id}: ${v.nodes.length} node(s) ${v.nodes[0]?.target.join(' ')}`);
      expect(summary).toEqual([]);
    });

    test('has one h1, skip link, landmarks and no sideways scroll', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      await expect(page.locator('header.site-header')).toHaveCount(1);
      await expect(page.locator('footer.site-footer')).toHaveCount(1);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    test('nav links are at least 48px tall', async ({ page }) => {
      await page.goto(path);
      for (const link of await page.locator('.site-nav a').all()) {
        const box = await link.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
      }
      await expect(page.locator('.site-nav a[aria-current="page"]')).toHaveCount(1);
    });
  });
}

test('home and about carry Person and ProfilePage JSON-LD', async ({ page }) => {
  for (const path of ['/', '/about/']) {
    await page.goto(path);
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw ?? '{}');
    const types = data['@graph'].map((n: { '@type': string }) => n['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'ProfilePage']));
  }
});

test('projects page lists featured work with live GitHub data', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { name: 'rag-lens' })).toBeVisible();
  await expect(page.getByText(/public repositories with \d+ stars/)).toBeVisible();
});

test('resume PDF is served', async ({ request }) => {
  const res = await request.get('/resume/chirag-singhal-resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
  expect((await res.body()).subarray(0, 4).toString()).toBe('%PDF');
});

test('contact uses a mailto link', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('a.btn[href^="mailto:chirag@oriz.in"]')).toHaveCount(1);
});

test('unknown pages show the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});
