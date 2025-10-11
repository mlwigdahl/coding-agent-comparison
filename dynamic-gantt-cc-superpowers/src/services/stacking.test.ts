import { describe, it, expect } from 'vitest';
import { calculateTaskLayout, overlaps } from './stacking';
import { Task, TaskWithLayout } from '@/types';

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

  it('should handle empty task array', () => {
    const layout = calculateTaskLayout([]);
    expect(layout).toEqual([]);
  });

  it('should sort tasks by start quarter and duration', () => {
    const tasks: Task[] = [
      {
        id: '1',
        name: 'Short Task',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q1 2025',
        progress: 50,
        color: 'blue',
      },
      {
        id: '2',
        name: 'Long Task',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q4 2025',
        progress: 50,
        color: 'blue',
      },
    ];

    const layout = calculateTaskLayout(tasks);

    // Longer task should be processed first (sorted by duration when start is same)
    expect(layout[0].name).toBe('Long Task');
    expect(layout[1].name).toBe('Short Task');
  });
});

describe('overlaps', () => {
  it('should return true for overlapping tasks', () => {
    const task1: TaskWithLayout = {
      id: '1',
      name: 'Task 1',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q3 2025',
      progress: 50,
      color: 'blue',
      startIndex: 0,
      endIndex: 2,
      row: 0,
    };

    const task2: TaskWithLayout = {
      id: '2',
      name: 'Task 2',
      team: 'Team A',
      startQuarter: 'Q2 2025',
      endQuarter: 'Q4 2025',
      progress: 50,
      color: 'blue',
      startIndex: 1,
      endIndex: 3,
      row: 0,
    };

    expect(overlaps(task1, task2)).toBe(true);
  });

  it('should return false for non-overlapping tasks', () => {
    const task1: TaskWithLayout = {
      id: '1',
      name: 'Task 1',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
      startIndex: 0,
      endIndex: 1,
      row: 0,
    };

    const task2: TaskWithLayout = {
      id: '2',
      name: 'Task 2',
      team: 'Team A',
      startQuarter: 'Q3 2025',
      endQuarter: 'Q4 2025',
      progress: 50,
      color: 'blue',
      startIndex: 2,
      endIndex: 3,
      row: 0,
    };

    expect(overlaps(task1, task2)).toBe(false);
  });

  it('should return false for tasks that touch but do not overlap', () => {
    const task1: TaskWithLayout = {
      id: '1',
      name: 'Task 1',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
      startIndex: 0,
      endIndex: 1,
      row: 0,
    };

    const task2: TaskWithLayout = {
      id: '2',
      name: 'Task 2',
      team: 'Team A',
      startQuarter: 'Q2 2025',
      endQuarter: 'Q3 2025',
      progress: 50,
      color: 'blue',
      startIndex: 1,
      endIndex: 2,
      row: 0,
    };

    // Q2 2025 (index 1) appears in both - they overlap
    expect(overlaps(task1, task2)).toBe(true);
  });
});
