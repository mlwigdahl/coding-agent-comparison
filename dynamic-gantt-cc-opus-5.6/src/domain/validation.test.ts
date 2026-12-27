import { describe, expect, test } from 'vitest';
import { normalizeName, parseProgress, validateName, validateTaskDraft } from './validation';
import type { TaskDraft } from './validation';

const draft: TaskDraft = {
  name: 'Build',
  team: 'Core',
  startQuarter: 1,
  endQuarter: 3,
  progress: '40',
  color: 'blue',
};

describe('names', () => {
  test('are trimmed', () => expect(normalizeName('  X y ')).toBe('X y'));
  test('must not be empty', () => {
    expect(validateName('', [])).toBe('Name is required.');
    expect(validateName(normalizeName('   '), [])).toBe('Name is required.');
  });
  test('must be unique, case-sensitively', () => {
    expect(validateName('A', ['A'])).toBe('"A" already exists.');
    expect(validateName('a', ['A'])).toBeNull();
  });
});

describe('parseProgress', () => {
  test.each([
    ['0', 0],
    ['100', 100],
    ['42', 42],
  ])('accepts %s', (raw, value) => expect(parseProgress(raw)).toBe(value));
  test.each(['-1', '101', '1.5', '1e2', 'abc', ''])('rejects %j', (raw) =>
    expect(parseProgress(raw)).toBeNull(),
  );
});

describe('validateTaskDraft', () => {
  test('returns a normalized task', () => {
    expect(validateTaskDraft({ ...draft, name: ' Build ' }, ['Other'], ['Core'])).toEqual({
      ok: true,
      task: { ...draft, progress: 40 },
    });
  });
  test('allows start equal to end', () => {
    expect(validateTaskDraft({ ...draft, endQuarter: 1 }, [], ['Core']).ok).toBe(true);
  });
  test('reports every invalid field', () => {
    const result = validateTaskDraft(
      { ...draft, name: 'Dup', team: 'Nope', endQuarter: 0, progress: '1.5' },
      ['Dup'],
      ['Core'],
    );
    expect(result).toEqual({
      ok: false,
      errors: {
        name: '"Dup" already exists.',
        team: 'Select a team.',
        endQuarter: 'End quarter must not be before start quarter.',
        progress: 'Enter a whole number from 0 to 100.',
      },
    });
  });
});
