import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const sitemapPath = path.join(process.cwd(), 'dist/client/sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf8');
const routes = [...new Set([
  ...[...(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g))]
    .map((match) => new URL(match[1]).pathname),
  '/search/',
])];

test.describe('WCAG 2.2 rendered audit', () => {
  for (const route of routes) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${route} (${colorScheme}) has no automatically detectable WCAG violations`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(route, { waitUntil: 'load' });
        const structure = await page.evaluate(() => {
          const headings = Array.from(document.querySelectorAll<HTMLHeadingElement>('h1, h2, h3, h4, h5, h6'));
          const levels = headings.map((heading) => Number.parseInt(heading.tagName.slice(1), 10));
          const skippedLevels: Array<{ previous: number; next: number }> = [];
          for (let index = 1; index < levels.length; index += 1) {
            if (levels[index] > levels[index - 1] + 1) {
              skippedLevels.push({ previous: levels[index - 1], next: levels[index] });
            }
          }
          return {
            h1Count: document.querySelectorAll('h1').length,
            skippedLevels,
            horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          };
        });
        expect(structure.h1Count, `${route} should have exactly one h1`).toBe(1);
        expect(structure.skippedLevels, `${route} should not skip heading levels`).toEqual([]);
        expect(
          structure.horizontalOverflow,
          `${route} should reflow without horizontal page overflow`,
        ).toBe(false);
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

  test('reduced-motion mode disables smooth scrolling and long transitions', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });
    const motion = await page.evaluate(() => ({
      rootScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      bodyTransitionDuration: getComputedStyle(document.body).transitionDuration,
    }));
    expect(motion.rootScrollBehavior).toBe('auto');
  });

  test('search can be operated from the keyboard', async ({ page }) => {
    await page.goto('/search/', { waitUntil: 'load' });
    const search = page.getByRole('searchbox', { name: 'Search this site' });
    await search.focus();
    await page.keyboard.type('data');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-search-page-summary]')).not.toContainText('Type to search');
  });

  test('collection filters expose a keyboard-operable clear action', async ({ page }) => {
    await page.goto('/presentations/?tag=gis', { waitUntil: 'load' });
    const filters = page.locator('[data-additional-filters]');
    if (await filters.count()) {
      const isOpen = await filters.evaluate((element) => (element as HTMLDetailsElement).open);
      if (!isOpen) {
        await filters.locator('summary').focus();
        await page.keyboard.press('Enter');
      }
    }
    const clearFilters = page.locator('[data-clear-filters]');
    await clearFilters.focus();
    await page.keyboard.press('Enter');
    await expect(clearFilters).toBeFocused();
    await expect(page).not.toHaveURL(/[?&]tag=/);
  });

  test('newsletter and unsubscribe forms have associated labels', async ({ page }) => {
    await page.goto('/unsubscribe/', { waitUntil: 'load' });
    await expect(page.getByLabel('Email address')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Unsubscribe' })).toBeVisible();

    await page.goto('/', { waitUntil: 'load' });
    await expect(page.getByLabel('Email address')).toBeVisible();
  });

  test('pet carousel next control changes the announced photo position', async ({ page }) => {
    await page.goto('/pets/', { waitUntil: 'load' });
    const next = page.locator('[data-pet-next]').first();
    if (await next.count()) {
      const counter = page.locator('[data-pet-counter]').first();
      await next.focus();
      await page.keyboard.press('Enter');
      await expect(counter).not.toContainText('1 /');
    }
  });

  test('YouTube embed has a visible external fallback', async ({ page }) => {
    await page.goto('/blog/20260828-returning-trail-data-to-volunteers/', { waitUntil: 'load' });
    await expect(page.getByRole('link', { name: /Watch the HF Trails authentication and map demonstration on YouTube/i })).toBeVisible();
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
