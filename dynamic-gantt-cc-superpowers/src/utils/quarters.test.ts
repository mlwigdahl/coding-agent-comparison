import { describe, it, expect } from 'vitest';
import { quarterToIndex, indexToQuarter, quartersBetween, quarterToPixels } from './quarters';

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

  it('should throw error for invalid quarter', () => {
    expect(() => quarterToIndex('Q5 2025')).toThrow('Invalid quarter: Q5 2025');
  });

  it('should throw error for quarter outside range', () => {
    expect(() => quarterToIndex('Q1 2024')).toThrow('Invalid quarter: Q1 2024');
  });
});

describe('indexToQuarter', () => {
  it('should convert 0 to Q1 2025', () => {
    expect(indexToQuarter(0)).toBe('Q1 2025');
  });

  it('should convert 15 to Q4 2028', () => {
    expect(indexToQuarter(15)).toBe('Q4 2028');
  });

  it('should throw error for negative index', () => {
    expect(() => indexToQuarter(-1)).toThrow('Invalid index: -1');
  });

  it('should throw error for index too large', () => {
    expect(() => indexToQuarter(16)).toThrow('Invalid index: 16');
  });
});

describe('quartersBetween', () => {
  it('should return correct number of quarters', () => {
    expect(quartersBetween('Q1 2025', 'Q1 2025')).toBe(1);
    expect(quartersBetween('Q1 2025', 'Q4 2025')).toBe(4);
    expect(quartersBetween('Q1 2025', 'Q4 2028')).toBe(16);
  });
});

describe('quarterToPixels', () => {
  it('should convert quarter to pixels', () => {
    expect(quarterToPixels('Q1 2025', 80)).toBe(0);
    expect(quarterToPixels('Q2 2025', 80)).toBe(80);
    expect(quarterToPixels('Q4 2028', 80)).toBe(1200);
  });

  it('should work with different quarter widths', () => {
    expect(quarterToPixels('Q1 2025', 100)).toBe(0);
    expect(quarterToPixels('Q2 2025', 100)).toBe(100);
  });
});
