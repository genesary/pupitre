import { expect, test, type Locator, type Page } from '@playwright/test';

import { ACCOUNTS, signIn } from './helpers';

// Contrast of the texts the pupitre CSS left unreadable: each must reach the
// WCAG AA ratio (4.5:1) against the
// background it really sits on, its ancestors' opacity included.

/**
 * Contrast ratio of an element's text against its composited background. Only background colours
 * are composited, not background images: text on a gradient card (`.continue-hero`, `.xp-hero`)
 * would be misread, so such elements are not checked here.
 */
async function contrast(locator: Locator): Promise<number> {
  return locator.evaluate((element) => {
    type Rgba = { r: number; g: number; b: number; a: number };
    // Computed colours are not always rgb(): a theme colour with an opacity comes out as oklab().
    // Painting the colour on a canvas pixel reads it back in sRGB, whatever its notation.
    const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const parse = (css: string): Rgba => {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = css;
      pixel.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = pixel.getImageData(0, 0, 1, 1).data;
      return { r, g, b, a: a / 255 };
    };
    const over = (top: Rgba, bottom: Rgba): Rgba => ({
      r: top.r * top.a + bottom.r * (1 - top.a),
      g: top.g * top.a + bottom.g * (1 - top.a),
      b: top.b * top.a + bottom.b * (1 - top.a),
      a: 1,
    });
    const luminance = ({ r, g, b }: Rgba) => {
      const channel = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };

    const layers: Rgba[] = [];
    for (let e: Element | null = element; e; e = e.parentElement) {
      const color = parse(getComputedStyle(e).backgroundColor);
      if (color.a > 0) layers.push(color);
      if (color.a >= 1) break;
    }
    let background = parse(getComputedStyle(document.body).backgroundColor);
    for (const layer of layers.reverse()) background = over(layer, background);
    let opacity = 1;
    for (let e: Element | null = element; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
    const ink = parse(getComputedStyle(element).color);
    const text = over({ ...ink, a: ink.a * opacity }, background);

    const [light, dark] = [luminance(text), luminance(background)].sort((x, y) => y - x);
    return (light! + 0.05) / (dark! + 0.05);
  });
}

async function expectReadable(page: Page, locator: Locator, name: string) {
  await expect(locator, name).toBeVisible();
  // The panels fade in on arrival: measure the colours once they have settled.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity),
  );
  expect(await contrast(locator), `${name} on ${page.url()}`).toBeGreaterThanOrEqual(4.5);
}

// The three themes: light, dark, and the demonstration theme of @pupitre/theme (theme.demo.css).
const THEMES = [
  { name: 'light', colorScheme: 'light', demo: false },
  { name: 'dark', colorScheme: 'dark', demo: false },
  { name: 'demo', colorScheme: 'light', demo: true },
] as const;

for (const theme of THEMES) {
  test.describe(`${theme.name} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme.colorScheme });
      // An init script runs before <html> exists: set the theme once the document is parsed.
      if (theme.demo) {
        await page.addInitScript(() =>
          document.addEventListener('DOMContentLoaded', () => (document.documentElement.dataset.theme = 'demo')),
        );
      }
    });

    test('locked modules and the current module stay readable', async ({ page }) => {
      await signIn(page, ACCOUNTS.alice, '/courses/pupitre-demo');
      await expectReadable(page, page.locator('.mod-row.locked .mod-name').first(), 'locked module name');
      await expectReadable(page, page.locator('.mod-row.locked .badge').getByText('Verrouillé').first(), '« Verrouillé »');

      await page.goto('/courses/kubernetes-basics');
      await page.getByRole('link', { name: /Continuer le cours/ }).click();
      await expectReadable(page, page.locator('.sidebar-link.locked .sidebar-link-text').first(), 'locked sidebar module');
      await expectReadable(page, page.locator('.sidebar-link.active .sidebar-link-text').first(), 'current sidebar module');
    });

    test('the learner pages stay readable', async ({ page }) => {
      await signIn(page, ACCOUNTS.alice, '/courses');
      await expectReadable(page, page.getByRole('button', { name: 'Tout', exact: true }), '« Tout » chip');
      const completed = page.getByRole('button', { name: /Terminés/ });
      await expectReadable(page, completed, '« Terminés » chip');
      await completed.click();
      await expectReadable(page, completed, '« Terminés » chip, on');

      await page.goto('/courses/kubernetes-basics');
      await expectReadable(page, page.locator('.mod-name').first(), 'module name');

      await page.goto('/courses/atelier-kubernetes');
      await expectReadable(page, page.locator('.session-title').first(), 'session title');

      await page.goto('/agenda');
      await expectReadable(page, page.locator('.cal-today-btn'), '« Aujourd’hui »');
      await expectReadable(page, page.locator('.cal-month-btn'), 'month');
      await expectReadable(page, page.locator('.cal-cell:not(.other-month):not(.today) .cal-day-num').first(), 'day number');
      await expectReadable(page, page.locator('.ev-course').first(), 'upcoming session');
    });

    test('the admin and manager pages stay readable', async ({ page }) => {
      await signIn(page, ACCOUNTS.admin, '/admin/courses');
      await expectReadable(page, page.locator('.link-btn.violet').first(), '« Définition » link');

      await page.goto('/admin/settings');
      await expectReadable(page, page.locator('.info-box').first(), 'info box');

      await page.getByRole('button', { name: 'Déconnexion' }).click();
      await signIn(page, ACCOUNTS.manager, '/manager/users');
      await expectReadable(page, page.locator('.mu-table tbody td').getByText('alice', { exact: true }), 'member name');
    });
  });
}

// Colour pairs of the theme, read from its variables: text at 4.5:1, borders and the focus outline
// at 3:1 (WCAG 1.4.3 and 1.4.11). A background given as [colour, alpha] is composited over the card,
// or over the surface given third: badges sit on cards and on inset surfaces.
type Background = string | [string, number] | [string, number, string];
const PAIRS: { name: string; fg: string; bg: Background; min: number }[] = [
  { name: 'primary text on a card', fg: '--color-primary-ink', bg: '--color-surface-card', min: 4.5 },
  { name: 'primary colour on a card', fg: '--color-primary', bg: '--color-surface-card', min: 3 },
  { name: 'text on the primary colour', fg: '--color-on-primary', bg: '--color-primary', min: 4.5 },
  { name: 'text on a hovered primary button', fg: '--color-on-primary', bg: ['--color-primary', 0.9], min: 4.5 },
  { name: 'text on a destructive button', fg: '--color-on-primary', bg: '--color-danger', min: 4.5 },
  { name: 'text on a hovered destructive button', fg: '--color-on-primary', bg: ['--color-danger', 0.9], min: 4.5 },
  { name: 'success badge', fg: '--color-success-ink', bg: ['--color-success', 0.1, '--color-surface-inset'], min: 4.5 },
  { name: 'warning badge', fg: '--color-warning-ink', bg: ['--color-warning', 0.1, '--color-surface-inset'], min: 4.5 },
  { name: 'danger badge', fg: '--color-danger-ink', bg: ['--color-danger', 0.1, '--color-surface-inset'], min: 4.5 },
  { name: 'info badge', fg: '--color-info-ink', bg: ['--color-info', 0.1, '--color-surface-inset'], min: 4.5 },
  { name: 'field border on a card', fg: '--color-line-strong', bg: '--color-surface-card', min: 3 },
  { name: 'field border on the page', fg: '--color-line-strong', bg: '--color-surface-page', min: 3 },
  { name: 'focus outline on a card', fg: '--color-info', bg: '--color-surface-card', min: 3 },
  { name: 'focus outline on the page', fg: '--color-info', bg: '--color-surface-page', min: 3 },
];

const PAIR_THEMES = [
  { name: 'light', dark: false, demo: false },
  { name: 'dark', dark: true, demo: false },
  { name: 'demo', dark: false, demo: true },
  { name: 'demo dark', dark: true, demo: true },
] as const;

for (const theme of PAIR_THEMES) {
  test(`the colour pairs of the ${theme.name} theme reach their ratio`, async ({ page }) => {
    await page.goto('/login');
    const ratios = await page.evaluate(
      ({ pairs, dark, demo }) => {
        document.documentElement.classList.toggle('dark', dark);
        if (demo) document.documentElement.dataset.theme = 'demo';
        type Rgba = { r: number; g: number; b: number; a: number };
        const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const probe = document.body.appendChild(document.createElement('div'));
        const read = (css: string): Rgba => {
          probe.style.color = css;
          pixel.clearRect(0, 0, 1, 1);
          pixel.fillStyle = getComputedStyle(probe).color;
          pixel.fillRect(0, 0, 1, 1);
          const [r = 0, g = 0, b = 0, a = 0] = pixel.getImageData(0, 0, 1, 1).data;
          return { r, g, b, a: a / 255 };
        };
        const over = (top: Rgba, bottom: Rgba): Rgba => ({
          r: top.r * top.a + bottom.r * (1 - top.a),
          g: top.g * top.a + bottom.g * (1 - top.a),
          b: top.b * top.a + bottom.b * (1 - top.a),
          a: 1,
        });
        const luminance = ({ r, g, b }: Rgba) => {
          const channel = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        };
        const card = read('var(--color-surface-card)');
        return pairs.map(({ name, fg, bg }) => {
          const back =
            typeof bg === 'string'
              ? over(read(`var(${bg})`), card)
              : over(
                  read(`color-mix(in oklab, var(${bg[0]}) ${bg[1] * 100}%, transparent)`),
                  bg[2] ? over(read(`var(${bg[2]})`), card) : card,
                );
          const [light, darker] = [luminance(over(read(`var(${fg})`), back)), luminance(back)].sort((x, y) => y - x);
          return { name, ratio: (light! + 0.05) / (darker! + 0.05) };
        });
      },
      { pairs: PAIRS, dark: theme.dark, demo: theme.demo },
    );
    for (const [index, { name, ratio }] of ratios.entries()) {
      expect.soft(ratio, name).toBeGreaterThanOrEqual(PAIRS[index]!.min);
    }
  });
}
