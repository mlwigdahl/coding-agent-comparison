import type { QuarterIndex } from './types';

export const FIRST_YEAR = 2025;
export const QUARTER_COUNT = 16;

export const QUARTER_LABELS: readonly string[] = Array.from(
  { length: QUARTER_COUNT },
  (_, i) => `Q${(i % 4) + 1} ${FIRST_YEAR + Math.floor(i / 4)}`,
);

export function formatQuarter(index: QuarterIndex): string {
  return QUARTER_LABELS[index] ?? '';
}

export function parseQuarter(label: string): QuarterIndex | null {
  const index = QUARTER_LABELS.indexOf(label);
  return index === -1 ? null : index;
}
