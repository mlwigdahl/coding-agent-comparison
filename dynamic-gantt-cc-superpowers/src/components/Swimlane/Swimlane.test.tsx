import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Swimlane } from './Swimlane';
import { Task } from '@/types';

describe('Swimlane', () => {
  const mockTasks: Task[] = [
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
      progress: 75,
      color: 'indigo',
    },
  ];

  it('should render team name', () => {
    const onTaskClick = vi.fn();
    render(<Swimlane teamName="Team A" tasks={mockTasks} onTaskClick={onTaskClick} />);

    expect(screen.getByText('Team A')).toBeInTheDocument();
  });

  it('should display task count in parentheses', () => {
    const onTaskClick = vi.fn();
    render(<Swimlane teamName="Team A" tasks={mockTasks} onTaskClick={onTaskClick} />);

    expect(screen.getByText('(2)')).toBeInTheDocument();
  });

  it('should display (0) when no tasks', () => {
    const onTaskClick = vi.fn();
    render(<Swimlane teamName="Team A" tasks={[]} onTaskClick={onTaskClick} />);

    expect(screen.getByText('(0)')).toBeInTheDocument();
  });

  it('should calculate height based on max stacked row', () => {
    // Create overlapping tasks that will stack
    const overlappingTasks: Task[] = [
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
        progress: 75,
        color: 'indigo',
      },
    ];

    const onTaskClick = vi.fn();
    const { container } = render(
      <Swimlane teamName="Team A" tasks={overlappingTasks} onTaskClick={onTaskClick} />
    );

    // Find the swimlane container
    const swimlaneContainer = container.querySelector('[data-testid="swimlane-container"]') as HTMLElement;
    expect(swimlaneContainer).toBeInTheDocument();

    // Height should be calculated as: (maxRow + 1) * (TASK_HEIGHT + ROW_GAP) + ROW_GAP
    // With 2 overlapping tasks, we expect 2 rows (row 0 and row 1)
    // So height should be at least 2 * (40 + 8) + 8 = 104px
    const minHeight = swimlaneContainer.style.minHeight;
    const height = parseInt(minHeight);
    expect(height).toBeGreaterThanOrEqual(104);
  });

  it('should render placeholder for TaskBar components', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<Swimlane teamName="Team A" tasks={mockTasks} onTaskClick={onTaskClick} />);

    // Should render task placeholders (we'll use divs for now since TaskBar is not yet implemented)
    const taskElements = container.querySelectorAll('[data-testid="task-placeholder"]');
    expect(taskElements).toHaveLength(2);
  });

  it('should apply correct positioning to tasks based on row', () => {
    const overlappingTasks: Task[] = [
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
        progress: 75,
        color: 'indigo',
      },
    ];

    const onTaskClick = vi.fn();
    const { container } = render(
      <Swimlane teamName="Team A" tasks={overlappingTasks} onTaskClick={onTaskClick} />
    );

    const taskElements = container.querySelectorAll('[data-testid="task-placeholder"]');

    // First task should be at row 0: 0 * (40 + 8) + 40 = 40px
    const task1Style = window.getComputedStyle(taskElements[0]);
    const task1Top = parseInt(task1Style.top);
    expect(task1Top).toBe(40);

    // Second task should be at row 1: 1 * (40 + 8) + 40 = 88px
    const task2Style = window.getComputedStyle(taskElements[1]);
    const task2Top = parseInt(task2Style.top);
    expect(task2Top).toBe(88);
  });
});
