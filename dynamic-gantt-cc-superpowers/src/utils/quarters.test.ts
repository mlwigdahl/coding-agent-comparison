import { describe, it, expect } from 'vitest';
import { quarterToIndex, indexToQuarter, quartersBetween } from './quarters';

describe('quarterToIndex', () => {
  it('should convert Q1 2025 to 0', () => {
    expect(quarterToIndex('Q1 2025')).toBe(0);
  });

  it('should convert Q4 2028 to 15', () => {
    expect(quarterToIndex('Q4 2028')).toBe(15);
  });

  it('should convert Q3 2026 to 6', () => {
    expect(quarterToIndex('Q3 2026')).toBe(6);
  });
});

describe('indexToQuarter', () => {
  it('should convert 0 to Q1 2025', () => {
    expect(indexToQuarter(0)).toBe('Q1 2025');
  });

  it('should convert 15 to Q4 2028', () => {
    expect(indexToQuarter(15)).toBe('Q4 2028');
  });
});

describe('quartersBetween', () => {
  it('should return correct number of quarters', () => {
    expect(quartersBetween('Q1 2025', 'Q1 2025')).toBe(1);
    expect(quartersBetween('Q1 2025', 'Q4 2025')).toBe(4);
    expect(quartersBetween('Q1 2025', 'Q4 2028')).toBe(16);
  });
});
