import { expect, test } from '@playwright/test';
import { boxOf, buildProject, exampleText, openProject } from './helpers';

test('loads without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test('pills line up with their quarters and do not overlap', async ({ page }) => {
  await openProject(page, exampleText);
  const cells = await page
    .getByTestId('quarter-cell')
    .evaluateAll((all) => all.map((cell) => cell.getBoundingClientRect().toJSON() as DOMRect));
  const expected: [string, number, number][] = [
    ['Onboarding Flow', 0, 2],
    ['Dispense -- Basic', 2, 3],
    ['Signature Capture', 1, 3],
  ];
  const boxes: Awaited<ReturnType<typeof boxOf>>[] = [];
  for (const [name, start, end] of expected) {
    const box = await boxOf(page, name);
    expect(Math.abs(box.x - cells[start]!.left)).toBeLessThan(2);
    expect(Math.abs(box.x + box.width - cells[end]!.right)).toBeLessThan(2);
    boxes.push(box);
  }
  boxes.forEach((a, i) =>
    boxes.slice(i + 1).forEach((b) => {
      const apart =
        a.x + a.width <= b.x + 1 ||
        b.x + b.width <= a.x + 1 ||
        a.y + a.height <= b.y ||
        b.y + b.height <= a.y;
      expect(apart).toBe(true);
    }),
  );
});

test('the Teams column stays visible above pills when scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await openProject(page, buildProject(['Core'], { M: [['Long', 'Core', 'Q1 2025', 'Q4 2028']] }));
  const scrolled = await page.getByTestId('grid').evaluate((grid) => {
    grid.scrollLeft = grid.scrollWidth;
    return grid.scrollLeft;
  });
  expect(scrolled).toBeGreaterThan(200);
  const label = await page.getByText('Core', { exact: true }).boundingBox();
  expect(label!.x).toBeLessThan(200);
  const onTop = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x!, y!)?.closest('[data-task]') === null,
    [100, label!.y + label!.height / 2],
  );
  expect(onTop).toBe(true);
  await expect(page.getByText('Teams', { exact: true })).toBeInViewport();
});

test('the orange bar shows the percentage', async ({ page }) => {
  await openProject(page, exampleText);
  const bars = await page.getByTestId('progress-bar').evaluateAll((all) =>
    all.map((bar) => ({
      width: bar.getBoundingClientRect().width,
      track: bar.parentElement!.getBoundingClientRect().width,
      color: getComputedStyle(bar).backgroundColor,
    })),
  );
  // Pills are in name order: Dispense 0%, Onboarding 90%, Signature 0%.
  [0, 0.9, 0].forEach((fraction, i) => {
    expect(Math.abs(bars[i]!.width - bars[i]!.track * fraction)).toBeLessThan(1);
    expect(bars[i]!.color).toBe('rgb(249, 115, 22)');
  });
});

test('a long name truncates and leaves the percentage visible', async ({ page }) => {
  const name = 'x'.repeat(100);
  await openProject(
    page,
    buildProject(['Core'], { M: [[name, 'Core', 'Q1 2025', 'Q1 2025', 100]] }),
  );
  const box = await boxOf(page, name);
  const percent = (await page.getByText('100%').boundingBox())!;
  expect(percent.x + percent.width).toBeLessThan(box.x + box.width);
  expect(box.width).toBeLessThan(120);
});
