import { describe, expect, test } from 'vitest';
import example from '../../tests/fixtures/example-project.json';
import { parseProjectFile, serializeProject } from './projectFile';

type Path = (string | number)[];

/** The example file with one value replaced (undefined removes it). */
function exampleWith(path: Path, value: unknown): string {
  const copy = structuredClone(example) as unknown;
  let target = copy as Record<string | number, unknown>;
  for (const key of path.slice(0, -1)) target = target[key] as typeof target;
  target[path[path.length - 1] as string] = value;
  return JSON.stringify(copy);
}

test('round-trips the example with the documented structure', () => {
  const first = parseProjectFile(JSON.stringify(example));
  if (!first.ok) throw new Error(first.errors.join());
  expect(first.project.activeTimeline).toBe('Main Timeline');
  const text = serializeProject(first.project, new Date(example.exportDate));
  expect(JSON.parse(text)).toEqual(example);
  expect(parseProjectFile(text)).toEqual(first);
});

test('accepts a missing exportDate, unknown properties and no teams', () => {
  expect(parseProjectFile(exampleWith(['exportDate'], undefined)).ok).toBe(true);
  expect(parseProjectFile(exampleWith(['extra'], 1)).ok).toBe(true);
  const empty = { scenarios: [{ name: 'M', tasks: [] }], activeScenario: 'M', swimlanes: [] };
  expect(parseProjectFile(JSON.stringify(empty)).ok).toBe(true);
});

describe('rejects', () => {
  const T: Path = ['scenarios', 0, 'tasks', 0];
  const at = 'scenarios[0].tasks[0]';
  test.each<[string, Path, unknown, string]>([
    ['missing scenarios', ['scenarios'], undefined, 'scenarios:'],
    ['empty scenarios', ['scenarios'], [], 'scenarios:'],
    ['non-object scenario', ['scenarios', 0], 5, 'scenarios[0]:'],
    ['missing tasks', ['scenarios', 0, 'tasks'], undefined, 'scenarios[0].tasks:'],
    ['duplicate scenario', ['scenarios', 1, 'name'], 'Main Timeline', 'scenarios[1].name:'],
    ['missing swimlanes', ['swimlanes'], undefined, 'swimlanes:'],
    ['non-text swimlane', ['swimlanes', 0], 3, 'swimlanes[0]:'],
    ['empty swimlane', ['swimlanes', 0], '', 'swimlanes[0]:'],
    ['padded swimlane', ['swimlanes', 0], ' Pet Fish', 'swimlanes[0]:'],
    ['duplicate swimlane', ['swimlanes', 1], 'Pet Fish', 'swimlanes[1]:'],
    ['non-object task', T, null, `${at}:`],
    ['padded task name', [...T, 'name'], 'X ', `${at}.name:`],
    ['duplicate task', ['scenarios', 0, 'tasks', 1, 'name'], 'Onboarding Flow', 'tasks[1].name:'],
    ['unknown swimlane', [...T, 'swimlane'], 'Nope', `${at}.swimlane:`],
    ['bad start', [...T, 'startQuarter'], 'Q5 2025', `${at}.startQuarter:`],
    ['bad end', [...T, 'endQuarter'], 7, `${at}.endQuarter:`],
    ['reversed range', [...T, 'startQuarter'], 'Q4 2028', `${at}.endQuarter:`],
    ['fractional progress', [...T, 'progress'], 1.5, `${at}.progress:`],
    ['progress over 100', [...T, 'progress'], 101, `${at}.progress:`],
    ['negative progress', [...T, 'progress'], -1, `${at}.progress:`],
    ['text progress', [...T, 'progress'], '50', `${at}.progress:`],
    ['bad color', [...T, 'color'], 'red', `${at}.color:`],
    ['unknown active', ['activeScenario'], 'Nope', 'activeScenario:'],
    ['bad date', ['exportDate'], 'soon', 'exportDate:'],
  ])('%s', (_label, path, value, expected) => {
    const result = parseProjectFile(exampleWith(path, value));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join('\n')).toContain(expected);
  });

  test('text that is not JSON, and JSON that is not an object', () => {
    expect(parseProjectFile('{oops')).toEqual({
      ok: false,
      errors: ['The file is not valid JSON.'],
    });
    expect(parseProjectFile('[]').ok).toBe(false);
  });

  test('several problems at once', () => {
    const copy = structuredClone(example);
    copy.activeScenario = 'Nope';
    copy.scenarios[0]!.tasks[0]!.progress = 200;
    copy.scenarios[1]!.tasks[1]!.color = 'red';
    const result = parseProjectFile(JSON.stringify(copy));
    expect(result.ok ? [] : result.errors).toHaveLength(3);
  });
});
