import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

test.describe('WCAG 2.2 rendered audit', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
      test(`sitemap routes (${colorScheme}) have no automatically detectable WCAG violations`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.emulateMedia({ colorScheme });
        const sitemapResponse = await page.request.get('/sitemap.xml');
        expect(sitemapResponse.ok(), 'Sitemap request should succeed').toBe(true);
        const sitemap = await sitemapResponse.text();
        const locations = [...(sitemap ?? '').matchAll(/<loc>([^<]+)<\/loc>/g)]
          .map((match) => new URL(match[1]).pathname);
        const routes = [...new Set([...locations, '/search/'])];

        for (const route of routes) {
          await page.goto(route, { waitUntil: 'networkidle' });
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            // YouTube controls its iframe internals; third-party embed remediation is outside this site.
            .exclude('iframe[src*="youtube-nocookie.com"]')
            .analyze();
          const customContrast = await page.evaluate(() => {
          const parseRgb = (value: string) => {
            if (/^#[0-9a-f]{6}$/i.test(value)) {
              return [
                Number.parseInt(value.slice(1, 3), 16),
                Number.parseInt(value.slice(3, 5), 16),
                Number.parseInt(value.slice(5, 7), 16),
                1,
              ];
            }
            const match = value.match(/rgba?\(([^)]+)\)/);
            if (!match) return null;
            const values = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
            return [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0, values[3] ?? 1];
          };
          const luminance = (rgb: number[]) => {
            const linear = rgb.slice(0, 3).map((channel) => {
              const value = channel / 255;
              return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
          };
          const contrast = (foreground: number[], background: number[]) => {
            const a = luminance(foreground);
            const b = luminance(background);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          };
          const fallbackBackground = parseRgb(
            document.documentElement.dataset.theme === 'dark' ? '#1b1c19' : '#ebe5d3',
          ) ?? [235, 229, 211, 1];

          const effectiveBackground = (element: HTMLElement) => {
            let current: HTMLElement | null = element;
            while (current) {
              const background = parseRgb(getComputedStyle(current).backgroundColor);
              if (background && background[3] > 0 && background.slice(0, 3).some((channel) => channel >= 0)) {
                return background.slice(0, 3);
              }
              current = current.parentElement;
            }
            return fallbackBackground.slice(0, 3);
          };

          const failures: Array<{ target: string; ratio: number; threshold: number }> = [];
          const elements = Array.from(document.querySelectorAll<HTMLElement>('body *'));
          for (const element of elements) {
            if (!element.getClientRects().length || element.closest('[aria-hidden="true"]')) continue;
            const hasDirectText = Array.from(element.childNodes).some(
              (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
            );
            if (!hasDirectText) continue;
            const style = getComputedStyle(element);
            const foreground = parseRgb(style.color);
            if (!foreground) continue;
            const background = effectiveBackground(element);
            const fontSize = Number.parseFloat(style.fontSize);
            const fontWeight = Number.parseInt(style.fontWeight, 10) || 400;
            const threshold = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700) ? 3 : 4.5;
            const ratio = contrast(foreground, background);
            if (ratio + 0.01 < threshold) {
              failures.push({
                target: element.className
                  ? `.${String(element.className).trim().replace(/\s+/g, '.')}`
                  : element.tagName.toLowerCase(),
                ratio: Number(ratio.toFixed(2)),
                threshold,
              });
            }
          }
          return failures;
          });

          await mkdir('artifacts/a11y', { recursive: true });
          const reportName = `axe-${test.info().project.name}-${colorScheme}-${route.replaceAll('/', '_') || 'root'}.json`;
          await writeFile(`artifacts/a11y/${reportName}`, JSON.stringify({
            route,
            project: test.info().project.name,
            colorScheme,
            violations: results.violations,
            incomplete: results.incomplete,
            customContrast,
            passes: results.passes.length,
            timestamp: new Date().toISOString(),
          }, null, 2));

          expect(results.violations, `${route} had ${results.violations.length} axe violations`).toEqual([]);
          expect(
            customContrast,
            `${route} has text/background contrast below WCAG 2.2 AA thresholds`,
          ).toEqual([]);
        }
      });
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
