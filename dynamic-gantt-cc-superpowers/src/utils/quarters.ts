import { QUARTERS } from '@/constants';

export function quarterToIndex(quarter: string): number {
  const index = QUARTERS.indexOf(quarter);
  if (index === -1) {
    throw new Error(`Invalid quarter: ${quarter}`);
  }
  return index;
}

export function indexToQuarter(index: number): string {
  if (index < 0 || index >= QUARTERS.length) {
    throw new Error(`Invalid index: ${index}`);
  }
  return QUARTERS[index];
}

export function quartersBetween(start: string, end: string): number {
  const startIndex = quarterToIndex(start);
  const endIndex = quarterToIndex(end);
  return endIndex - startIndex + 1;
}

export function quarterToPixels(quarter: string, quarterWidth: number): number {
  return quarterToIndex(quarter) * quarterWidth;
}
