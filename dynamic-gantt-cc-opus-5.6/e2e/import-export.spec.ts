import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { buildProject, exampleText, importProject, openProject, pill } from './helpers';

async function exportText(page: Page) {
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^project-timelines-\d{4}-\d\d-\d\d\.json$/);
  return readFile(await download.path(), 'utf8');
}

const describeGrid = (page: Page) =>
  page
    .getByTestId('task-pill')
    .evaluateAll((all) => all.map((el) => [el.textContent, el.getAttribute('style')]));

test('export then import restores the same screen', async ({ page }) => {
  await openProject(page, exampleText);
  const before = await describeGrid(page);
  const text = await exportText(page);
  expect(JSON.parse(text)).toEqual({
    ...JSON.parse(exampleText),
    exportDate: expect.any(String),
  });

  await openProject(page, text);
  expect(await describeGrid(page)).toEqual(before);
});

test('import replaces everything, and the same file can be imported twice', async ({ page }) => {
  await openProject(page, exampleText);
  await importProject(
    page,
    buildProject(['Solo'], { Only: [['T', 'Solo', 'Q1 2025', 'Q1 2025']] }),
  );
  await expect(page.getByTestId('swimlane')).toHaveText(['Solo (1)']);
  await expect(page.getByLabel('Timeline', { exact: true }).getByRole('option')).toHaveText([
    'Only',
  ]);
  await expect(page.getByLabel('Timeline', { exact: true })).toHaveValue('Only');

  await importProject(page, exampleText);
  await pill(page, 'Onboarding Flow').click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(pill(page, 'Onboarding Flow')).toHaveCount(0);
  await importProject(page, exampleText);
  await expect(pill(page, 'Onboarding Flow')).toBeVisible();
});

test('a bad file is refused and changes nothing', async ({ page }) => {
  await openProject(page, exampleText);
  const before = await describeGrid(page);
  for (const [text, message] of [
    ['not json', 'The file is not valid JSON.'],
    [
      exampleText.replace('"progress": 90', '"progress": 900'),
      'scenarios[0].tasks[0].progress: must be a whole number from 0 to 100.',
    ],
  ] as const) {
    await importProject(page, text);
    await expect(page.getByRole('dialog')).toContainText(message);
    await page.getByRole('button', { name: 'Close' }).click();
  }
  expect(await describeGrid(page)).toEqual(before);
});
