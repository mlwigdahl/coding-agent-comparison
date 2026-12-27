import { expect, test } from 'vitest';
import example from '../../tests/fixtures/example-project.json?raw';
import { computeLayout } from './layout';
import { parseProjectFile } from './projectFile';

test('lays out the example timeline', () => {
  const result = parseProjectFile(example);
  if (!result.ok) throw new Error(result.errors.join());
  const { teams, timelines } = result.project;
  const layout = computeLayout(teams, timelines[0]?.tasks ?? []);

  expect(layout.lanes).toEqual([
    { team: 'Pet Fish', taskCount: 2, top: 0, height: 104 },
    { team: 'Infrastructure', taskCount: 1, top: 104, height: 60 },
  ]);
  expect(layout.totalHeight).toBe(164);
  // Name order is what keeps the switch animation working.
  expect(layout.pills.map((p) => [p.task.name, p.top, p.leftPercent, p.widthPercent])).toEqual([
    ['Dispense -- Basic', 56, 12.5, 12.5],
    ['Onboarding Flow', 12, 0, 18.75],
    ['Signature Capture', 116, 6.25, 18.75],
  ]);
});

test('an empty team keeps one row of height', () => {
  expect(computeLayout(['Solo'], []).lanes).toEqual([
    { team: 'Solo', taskCount: 0, top: 0, height: 60 },
  ]);
});
