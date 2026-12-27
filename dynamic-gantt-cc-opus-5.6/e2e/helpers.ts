import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const exampleText = readFileSync(
  new URL('../tests/fixtures/example-project.json', import.meta.url),
  'utf8',
);

type TaskRow = [name: string, team: string, start: string, end: string, progress?: number];

export function buildProject(teams: string[], timelines: Record<string, TaskRow[]>): string {
  return JSON.stringify({
    scenarios: Object.entries(timelines).map(([name, rows]) => ({
      name,
      tasks: rows.map(([task, swimlane, startQuarter, endQuarter, progress = 0]) => ({
        name: task,
        swimlane,
        startQuarter,
        endQuarter,
        progress,
        color: 'blue',
      })),
    })),
    activeScenario: Object.keys(timelines)[0],
    swimlanes: teams,
  });
}

export async function importProject(page: Page, text: string) {
  await page.getByLabel('Import file').setInputFiles({
    name: 'project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
}

export async function openProject(page: Page, text: string) {
  await page.goto('/');
  await importProject(page, text);
  await expect(page.getByTestId('swimlane').first()).toBeVisible();
}

export const pill = (page: Page, name: string) => page.locator(`[data-task="${name}"]`);

export async function boxOf(page: Page, name: string) {
  const box = await pill(page, name).boundingBox();
  if (!box) throw new Error(`${name} is not visible`);
  return box;
}
