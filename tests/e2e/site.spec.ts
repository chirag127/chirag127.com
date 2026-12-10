import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = [
  '/',
  '/work/',
  '/work/career/',
  '/work/projects/',
  '/work/skills/',
  '/work/certifications/',
  '/work/open-source/',
  '/resume/',
  '/library/',
  '/library/music/',
  '/library/anime/',
  '/library/discover/',
  '/me/',
  '/me/now/',
  '/me/health/',
  '/me/twin/',
  '/me/sources/',
  '/connect/contact/',
];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const path of PAGES) {
  test.describe(path, () => {
    test('passes axe (WCAG 2.2 AA), light and dark', async ({ page }) => {
      for (const theme of ['light', 'dark'] as const) {
        await page.addInitScript(t => localStorage.setItem('theme', t), theme);
        await page.goto(path);
        await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = false)));
        const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).exclude('img[src^="https://"]').analyze();
        const summary = result.violations.map(v => `${theme} ${v.id}: ${v.nodes.length} ${v.nodes[0]?.target.join(' ')}`);
        expect(summary).toEqual([]);
      }
    });

    test('has one h1, landmarks, canonical and no sideways scroll', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      await expect(page.locator('header[data-site-header]')).toHaveCount(1);
      await expect(page.locator('footer[data-site-footer]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://chirag127.com${path}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();
    });
  });
}

test('home carries Person and ProfilePage JSON-LD; sub-pages carry breadcrumbs', async ({ page }) => {
  await page.goto('/');
  let data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
  expect(data['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(expect.arrayContaining(['Person', 'ProfilePage']));
  await page.goto('/me/health/');
  data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
  expect(data['@graph'].map((n: { '@type': string }) => n['@type'])).toContain('BreadcrumbList');
});

test('career page shows TCS and QRsay.com by name', async ({ page }) => {
  await page.goto('/work/career/');
  await expect(page.getByRole('heading', { name: /Tata Consultancy Services/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /QRsay\.com/ })).toBeVisible();
});

test('projects page lists featured work with live GitHub data', async ({ page }) => {
  await page.goto('/work/projects/');
  await expect(page.getByRole('heading', { name: 'rag-lens' })).toBeVisible();
  await expect(page.getByText(/public repositories with \d+ stars/)).toBeVisible();
});

test('theme switch toggles dark mode and is remembered', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  await page.getByRole('button', { name: 'Switch between light and dark theme' }).click();
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(!before);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(!before);
});

test('pin page saves a pin that the home page lists', async ({ page }) => {
  await page.goto('/me/gear/');
  await page.getByRole('button', { name: 'Pin page' }).click();
  await expect(page.getByRole('button', { name: 'Pinned' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/');
  await expect(page.locator('[data-pins] a', { hasText: 'Gear' })).toBeVisible();
});

test('digital twin island renders a question box', async ({ page }) => {
  await page.goto('/me/twin/');
  await expect(page.getByLabel('Your question')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
});

test('llms.txt, sitemap, robots and AI context are served', async ({ request }) => {
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain('https://chirag127.com/work/career/');
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  const ctx = (await (await request.get('/ai/context.json')).json()) as { id: string }[];
  expect(ctx.map(r => r.id)).toContain('profile');
});

test('resume PDF is served', async ({ request }) => {
  const res = await request.get('/resume/chirag-singhal-resume.pdf');
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 4).toString()).toBe('%PDF');
});

test('unknown pages show the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});
