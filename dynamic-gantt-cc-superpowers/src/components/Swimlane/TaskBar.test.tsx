import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskBar } from './TaskBar';
import { TaskWithLayout } from '@/types';

describe('TaskBar', () => {
  const mockTask: TaskWithLayout = {
    id: '1',
    name: 'Test Task',
    team: 'Team A',
    startQuarter: 'Q1 2025',
    endQuarter: 'Q2 2025',
    progress: 50,
    color: 'blue',
    row: 0,
    startIndex: 0,
    endIndex: 1,
  };

  it('should render task name and progress percentage', () => {
    const onTaskClick = vi.fn();
    render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('should position based on quarter indices', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const taskBarContainer = container.querySelector('[data-testid="taskbar-container"]');
    expect(taskBarContainer).toHaveStyle({
      top: '8px', // ROW_GAP for row 0
    });
  });

  it('should calculate width based on quarter span', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      startIndex: 0,
      endIndex: 3, // 4 quarters
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    // Container should have correct width (4 * 80 = 320)
    const taskContainer = container.querySelector('[data-testid="taskbar-container"]');
    expect(taskContainer).toHaveStyle({ width: '320px' });
  });

  it('should use completed color when progress >= 50%', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      progress: 75,
      color: 'blue',
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    expect(mainRect).toHaveStyle({ backgroundColor: '#1e40af' }); // blue completed
  });

  it('should use uncompleted color when progress < 50%', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      progress: 25,
      color: 'blue',
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    expect(mainRect).toHaveStyle({ backgroundColor: '#3b82f6' }); // blue uncompleted
  });

  it('should render progress bar with correct width', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      progress: 75,
      startIndex: 0,
      endIndex: 3, // 4 quarters = 320px
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    const progressBar = container.querySelector('[data-testid="progress-bar"]');
    // Progress bar width is 75% (CSS percentage)
    expect(progressBar).toHaveStyle({ width: '75%' });
  });

  it('should call onTaskClick when clicked', async () => {
    const user = userEvent.setup();
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const taskBarContainer = container.querySelector('[data-testid="taskbar-container"]');
    await user.click(taskBarContainer!);

    expect(onTaskClick).toHaveBeenCalledWith(mockTask);
  });

  it('should render indigo color scheme', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      color: 'indigo',
      progress: 60,
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    expect(mainRect).toHaveStyle({ backgroundColor: '#3730a3' }); // indigo completed
  });

  it('should render with semicircular ends (rounded rect)', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    expect(mainRect).toHaveStyle({ borderRadius: '20px' }); // Half of TASK_HEIGHT
  });

  it('should render with outline stroke', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    // Check for border property
    expect(mainRect).toHaveStyle({ border: expect.stringContaining('2px solid') });
  });

  it('should position task in different rows', () => {
    const onTaskClick = vi.fn();
    const task: TaskWithLayout = {
      ...mockTask,
      row: 2,
    };
    const { container } = render(<TaskBar task={task} onTaskClick={onTaskClick} />);

    const taskBarContainer = container.querySelector('[data-testid="taskbar-container"]');
    // row 2: 2 * (TASK_HEIGHT + ROW_GAP) + ROW_GAP = 2 * 48 + 8 = 104
    expect(taskBarContainer).toHaveStyle({
      top: '104px',
    });
  });

  it('should have will-change: transform for performance', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const taskBarContainer = container.querySelector('[data-testid="taskbar-container"]');
    expect(taskBarContainer).toHaveStyle({
      willChange: 'transform, opacity',
    });
  });

  it('should render text layer separately from background layer', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    // Check for background layer (main rect)
    const mainRect = container.querySelector('[data-testid="task-main-rect"]');
    expect(mainRect).toBeInTheDocument();

    // Check for DOM text layer
    const textContainer = container.querySelector('[data-testid="taskbar-text"]');
    expect(textContainer).toBeInTheDocument();
  });

  it('should have fixed font-size to prevent text scaling jank', () => {
    const onTaskClick = vi.fn();
    const { container } = render(<TaskBar task={mockTask} onTaskClick={onTaskClick} />);

    const textContainer = container.querySelector('[data-testid="taskbar-text"]');

    // Critical anti-jank requirement: text must have fixed font-size
    // This ensures text never scales during animations
    expect(textContainer).toHaveStyle({ fontSize: '14px' });
  });
});
