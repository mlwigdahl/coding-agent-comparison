import { expect, test } from 'vitest';
import { formatQuarter, parseQuarter, QUARTER_LABELS } from './quarters';

test('covers Q1 2025 to Q4 2028 and round-trips', () => {
  expect(QUARTER_LABELS).toHaveLength(16);
  expect(QUARTER_LABELS[0]).toBe('Q1 2025');
  expect(QUARTER_LABELS[15]).toBe('Q4 2028');
  QUARTER_LABELS.forEach((label, i) => {
    expect(parseQuarter(label)).toBe(i);
    expect(formatQuarter(i)).toBe(label);
  });
});

test.each(['Q5 2025', 'Q1 2024', 'Q1 2029', 'q1 2025', ''])('rejects %j', (label) => {
  expect(parseQuarter(label)).toBeNull();
});

test('formats an unknown index as empty', () => {
  expect(formatQuarter(16)).toBe('');
});
