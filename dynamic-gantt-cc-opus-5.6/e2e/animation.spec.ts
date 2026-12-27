import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { boxOf, buildProject, openProject, pill } from './helpers';

// B, C and D reverse their visual order; C also changes team. Same stays put.
const project = buildProject(['One', 'Two'], {
  Before: [
    ['B', 'One', 'Q1 2025', 'Q2 2025'],
    ['C', 'One', 'Q3 2025', 'Q4 2025'],
    ['D', 'One', 'Q1 2026', 'Q2 2026'],
    ['Same', 'One', 'Q1 2028', 'Q1 2028'],
    ['Gone', 'Two', 'Q1 2025', 'Q1 2025'],
  ],
  After: [
    ['D', 'One', 'Q1 2025', 'Q2 2025'],
    ['A new', 'One', 'Q1 2027', 'Q2 2027'],
    ['C', 'Two', 'Q1 2026', 'Q4 2026'],
    ['B', 'One', 'Q3 2026', 'Q4 2026'],
    ['Same', 'One', 'Q1 2028', 'Q1 2028'],
  ],
});

const select = (page: Page, name: string) =>
  page.getByLabel('Timeline', { exact: true }).selectOption(name);

/** Running transitions as { task: [properties] }, checking each lasts 2 seconds. */
async function runningTransitions(page: Page) {
  const running = await page.evaluate(() =>
    document.getAnimations().map((animation) => ({
      task: ((animation.effect as KeyframeEffect).target as HTMLElement).dataset.task ?? 'lane',
      property: (animation as CSSTransition).transitionProperty,
      duration: animation.effect!.getComputedTiming().duration,
    })),
  );
  const byTask: Record<string, string[]> = {};
  for (const { task, property, duration } of running) {
    expect(duration).toBe(2000);
    (byTask[task] ??= []).push(property);
  }
  for (const properties of Object.values(byTask)) properties.sort();
  return byTask;
}

test('shared tasks move over 2 seconds, new ones fade in, missing ones go', async ({ page }) => {
  await openProject(page, project);
  const before = await page.getByTestId('task-pill').elementHandles();
  const names = await Promise.all(before.map((el) => el.getAttribute('data-task')));

  await select(page, 'After');
  expect(await runningTransitions(page)).toEqual({
    'A new': ['opacity'],
    B: ['left'],
    C: ['left', 'top', 'width'],
    D: ['left'],
  });
  await expect(pill(page, 'Gone')).toHaveCount(0);

  for (const [i, handle] of before.entries()) {
    if (names[i] === 'Gone') continue;
    const isSame = await handle.evaluate(
      (el, name) => el === document.querySelector(`[data-task="${name}"]`),
      names[i],
    );
    expect(isSame).toBe(true);
  }
});

test('switching again mid-animation settles in the right place', async ({ page }) => {
  await openProject(page, project);
  const start = await boxOf(page, 'C');
  await select(page, 'After');
  await page.waitForTimeout(300);
  await select(page, 'Before');
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await boxOf(page, 'C')).toEqual(start);
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openProject(page, project);
  await select(page, 'After');
  expect(await runningTransitions(page)).toEqual({});
});

test('200 tasks render and switch without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  const tasks = (shift: number) =>
    Array.from({ length: 200 }, (_, i): [string, string, string, string] => {
      const quarter = `Q${((i + shift) % 4) + 1} ${2025 + ((i + shift) % 3)}`;
      return [`T${i}`, `Team ${i % 5}`, quarter, 'Q4 2028'];
    });
  const teams = [0, 1, 2, 3, 4].map((i) => `Team ${i}`);
  await openProject(page, buildProject(teams, { One: tasks(0), Two: tasks(1) }));
  await select(page, 'Two');
  await expect(page.getByTestId('task-pill')).toHaveCount(200);
  expect(errors).toEqual([]);
});
