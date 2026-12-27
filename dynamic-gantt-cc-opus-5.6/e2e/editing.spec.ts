import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { boxOf, exampleText, openProject, pill } from './helpers';

async function addTask(page: Page, name: string, start: string, end: string) {
  await page.getByRole('button', { name: 'Add Task' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Task Name').fill(name);
  await dialog.getByLabel('Start Quarter').selectOption(start);
  await dialog.getByLabel('End Quarter').selectOption(end);
  await dialog.getByRole('button', { name: 'Add Task' }).click();
  await expect(dialog).toHaveCount(0);
}

test('build up a timeline by hand, with stacking kept current', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Team' }).click();
  await page.getByLabel('Team Name').fill('  Core  ');
  await page.getByRole('button', { name: 'Save Team' }).click();
  await expect(page.getByTestId('swimlane')).toHaveText('Core (0)');

  await addTask(page, 'First', 'Q1 2025', 'Q3 2025');
  await addTask(page, 'Second', 'Q3 2025', 'Q4 2025');
  await expect(page.getByTestId('swimlane')).toHaveText('Core (2)');
  expect((await boxOf(page, 'Second')).y).toBeGreaterThan((await boxOf(page, 'First')).y);

  await pill(page, 'Second').click();
  await page.getByLabel('Task Name').fill('Renamed');
  await page.getByLabel('Start Quarter').selectOption('Q4 2025');
  await page.getByRole('button', { name: 'Update Task' }).click();
  await expect(pill(page, 'Second')).toHaveCount(0);
  expect((await boxOf(page, 'Renamed')).y).toBe((await boxOf(page, 'First')).y);

  await pill(page, 'First').click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByTestId('swimlane')).toHaveText('Core (1)');
});

test('keyboard only: add a task, with focus held in the dialog and returned after', async ({
  page,
}) => {
  await openProject(page, exampleText);
  const addButton = page.getByRole('button', { name: 'Add Task' });
  await addButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Task Name')).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const escaped = await page.evaluate(
      () => document.activeElement !== document.body && !document.activeElement?.closest('dialog'),
    );
    expect(escaped).toBe(false);
  }
  await page.getByLabel('Task Name').focus();
  await page.keyboard.type('Typed');
  await page.keyboard.press('Enter');
  await expect(pill(page, 'Typed')).toBeVisible();
  await expect(addButton).toBeFocused();
});

test('Escape closes without saving', async ({ page }) => {
  await openProject(page, exampleText);
  await pill(page, 'Onboarding Flow').click();
  await page.getByLabel('Task Name').fill('Changed');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(pill(page, 'Onboarding Flow')).toBeVisible();
  await expect(pill(page, 'Changed')).toHaveCount(0);
});
