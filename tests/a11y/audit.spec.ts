import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const routes = [
  '/',
  '/blog/',
  '/blog/20260916-centralizing-volunteer-meeting-reminders/',
  '/projects/',
  '/projects/20260401-hftrails-platform/',
  '/presentations/',
  '/resume/',
  '/reads/',
  '/pets/',
  '/listens/',
  '/search/',
];

test.describe('WCAG 2.2 rendered audit', () => {
  for (const route of routes) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${route} (${colorScheme}) has no automatically detectable WCAG violations`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(route, { waitUntil: 'networkidle' });

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        await mkdir('artifacts/a11y', { recursive: true });
        const reportName = `axe-${test.info().project.name}-${colorScheme}-${route.replaceAll('/', '_') || 'root'}.json`;
        await writeFile(`artifacts/a11y/${reportName}`, JSON.stringify({
          route,
          project: test.info().project.name,
          colorScheme,
          violations: results.violations,
          incomplete: results.incomplete,
          passes: results.passes.length,
          timestamp: new Date().toISOString(),
        }, null, 2));

        expect(results.violations, `${route} had ${results.violations.length} axe violations`).toEqual([]);
      });
    }
  }

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focusedText).toContain('Skip');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('mobile navigation exposes a keyboard-operable menu', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile-only interaction');
    await page.goto('/', { waitUntil: 'networkidle' });
    const navigation = page.locator('.mobile-navigation');
    const menuSummary = navigation.locator(':scope > summary');
    await menuSummary.focus();
    await page.keyboard.press('Enter');
    await expect(navigation).toHaveJSProperty('open', true);
  });
});
