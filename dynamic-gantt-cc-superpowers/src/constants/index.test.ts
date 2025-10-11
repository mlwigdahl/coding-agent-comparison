import { describe, it, expect } from 'vitest';
import { QUARTERS, COLORS } from './index';

describe('Constants', () => {
  it('should have quarters from Q1 2025 to Q4 2028', () => {
    expect(QUARTERS).toHaveLength(16);
    expect(QUARTERS[0]).toBe('Q1 2025');
    expect(QUARTERS[15]).toBe('Q4 2028');
  });

  it('should have color definitions', () => {
    expect(COLORS.blue.uncompleted).toBe('#3b82f6');
    expect(COLORS.blue.completed).toBe('#1e40af');
    expect(COLORS.indigo.uncompleted).toBe('#6366f1');
    expect(COLORS.indigo.completed).toBe('#3730a3');
    expect(COLORS.orange).toBe('#f97316');
  });
});
