import { describe, it, expect } from 'vitest';
import { calculateTaskLayout } from './stacking';
import { Task } from '@/types';

describe('calculateTaskLayout', () => {
  it('should place single task in row 0', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    expect(layout[0].row).toBe(0);
    expect(layout[0].startIndex).toBe(0);
    expect(layout[0].endIndex).toBe(1);
  });

  it('should place non-overlapping tasks in same row', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      },
      {
        id: '2',
        name: 'Task 2',
        team: 'Team A',
        startQuarter: 'Q3 2025',
        endQuarter: 'Q4 2025',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    expect(layout[0].row).toBe(0);
    expect(layout[1].row).toBe(0);
  });

  it('should stack overlapping tasks in different rows', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q3 2025',
        progress: 50,
        color: 'blue',
      },
      {
        id: '2',
        name: 'Task 2',
        team: 'Team A',
        startQuarter: 'Q2 2025',
        endQuarter: 'Q4 2025',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    expect(layout[0].row).toBe(0);
    expect(layout[1].row).toBe(1);
  });

  it('should use compact bin-packing for complex overlaps', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      },
      {
        id: '2',
        name: 'Task 2',
        team: 'Team A',
        startQuarter: 'Q2 2025',
        endQuarter: 'Q3 2025',
        progress: 50,
        color: 'blue',
      },
      {
        id: '3',
        name: 'Task 3',
        team: 'Team A',
        startQuarter: 'Q4 2025',
        endQuarter: 'Q1 2026',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    // Task 1 and Task 2 overlap, so different rows
    expect(layout[0].row).toBe(0);
    expect(layout[1].row).toBe(1);

    // Task 3 doesn't overlap with Task 1, should go in row 0 (compact packing)
    expect(layout[2].row).toBe(0);
  });

  it('should handle tasks that span multiple quarters', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Long Task',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q4 2025',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    expect(layout[0].startIndex).toBe(0);
    expect(layout[0].endIndex).toBe(3);
  });
});
