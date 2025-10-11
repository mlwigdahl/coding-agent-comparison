import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTaskAnimation } from './useTaskAnimation';
import { TaskWithLayout } from '@/types';

describe('useTaskAnimation', () => {
  const createTask = (
    id: string,
    name: string,
    startIndex: number,
    endIndex: number,
    row: number
  ): TaskWithLayout => ({
    id,
    name,
    team: 'Team A',
    startQuarter: 'Q1 2025',
    endQuarter: 'Q2 2025',
    progress: 50,
    color: 'blue',
    startIndex,
    endIndex,
    row,
  });

  describe('initial render', () => {
    it('should return empty animation states on first render', () => {
      const tasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
      ];

      const { result } = renderHook(() => useTaskAnimation(tasks, 'team-a'));

      expect(result.current.enteringTasks).toEqual([]);
      expect(result.current.exitingTasks).toEqual([]);
      expect(result.current.persistingTasks).toEqual([]);
    });
  });

  describe('task entering', () => {
    it('should identify new tasks as entering', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Add a new task
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.enteringTasks).toHaveLength(1);
      expect(result.current.enteringTasks[0].name).toBe('Task 2');
    });

    it('should identify multiple new tasks as entering', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Add multiple new tasks
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
        createTask('3', 'Task 3', 4, 5, 1),
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.enteringTasks).toHaveLength(2);
      expect(result.current.enteringTasks.map((t) => t.name)).toEqual(['Task 2', 'Task 3']);
    });
  });

  describe('task exiting', () => {
    it('should identify removed tasks as exiting', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Remove a task
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.exitingTasks).toHaveLength(1);
      expect(result.current.exitingTasks[0].name).toBe('Task 2');
    });

    it('should identify all removed tasks as exiting', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
        createTask('3', 'Task 3', 4, 5, 1),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Remove all tasks
      const updatedTasks: TaskWithLayout[] = [];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.exitingTasks).toHaveLength(3);
      expect(result.current.exitingTasks.map((t) => t.name)).toEqual([
        'Task 1',
        'Task 2',
        'Task 3',
      ]);
    });
  });

  describe('task persisting', () => {
    it('should identify tasks with same name as persisting', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Keep both tasks, possibly with changed positions
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 2, 0), // Extended duration
        createTask('2', 'Task 2', 3, 4, 1), // Moved position and row
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.persistingTasks).toHaveLength(2);
      expect(result.current.persistingTasks.map((t) => t.name)).toEqual(['Task 1', 'Task 2']);
    });

    it('should track position changes for persisting tasks', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Task moves to different position
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 4, 5, 2), // New position and row
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.persistingTasks).toHaveLength(1);
      expect(result.current.persistingTasks[0].startIndex).toBe(4);
      expect(result.current.persistingTasks[0].row).toBe(2);
    });
  });

  describe('mixed changes', () => {
    it('should handle entering, exiting, and persisting tasks simultaneously', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
        createTask('2', 'Task 2', 2, 3, 0),
        createTask('3', 'Task 3', 4, 5, 1),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Keep Task 1, remove Task 2, add Task 4, keep Task 3 but move it
      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0), // Persisting
        createTask('3', 'Task 3', 2, 3, 0), // Persisting (moved)
        createTask('4', 'Task 4', 6, 7, 1), // Entering
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.persistingTasks).toHaveLength(2);
      expect(result.current.persistingTasks.map((t) => t.name)).toEqual(['Task 1', 'Task 3']);
      expect(result.current.exitingTasks).toHaveLength(1);
      expect(result.current.exitingTasks[0].name).toBe('Task 2');
      expect(result.current.enteringTasks).toHaveLength(1);
      expect(result.current.enteringTasks[0].name).toBe('Task 4');
    });
  });

  describe('team changes', () => {
    it('should reset animation state when team changes', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Change team
      const newTeamTasks: TaskWithLayout[] = [
        createTask('2', 'Task 2', 2, 3, 0),
      ];

      rerender({ tasks: newTeamTasks, teamId: 'team-b' });

      // Should not show old tasks as exiting or new tasks as entering
      // because it's a different team context
      expect(result.current.enteringTasks).toEqual([]);
      expect(result.current.exitingTasks).toEqual([]);
      expect(result.current.persistingTasks).toEqual([]);
    });
  });

  describe('edge cases', () => {
    it('should handle empty task arrays', () => {
      const { result } = renderHook(() => useTaskAnimation([], 'team-a'));

      expect(result.current.enteringTasks).toEqual([]);
      expect(result.current.exitingTasks).toEqual([]);
      expect(result.current.persistingTasks).toEqual([]);
    });

    it('should handle tasks with identical names but different IDs', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task A', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      // Same name, different ID
      const updatedTasks: TaskWithLayout[] = [
        createTask('2', 'Task A', 2, 3, 0),
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      // Should treat as same task (tracked by name)
      expect(result.current.persistingTasks).toHaveLength(1);
      expect(result.current.persistingTasks[0].name).toBe('Task A');
      expect(result.current.persistingTasks[0].id).toBe('2'); // New ID
    });
  });

  describe('CSS class generation', () => {
    it('should provide CSS class helper for entering tasks', () => {
      const initialTasks: TaskWithLayout[] = [];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.getAnimationClass('Task 1')).toBe('task-entering');
    });

    it('should provide CSS class helper for exiting tasks', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      const updatedTasks: TaskWithLayout[] = [];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.getAnimationClass('Task 1')).toBe('task-exiting');
    });

    it('should provide CSS class helper for persisting tasks', () => {
      const initialTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result, rerender } = renderHook(
        ({ tasks, teamId }) => useTaskAnimation(tasks, teamId),
        {
          initialProps: { tasks: initialTasks, teamId: 'team-a' },
        }
      );

      const updatedTasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 2, 3, 1), // Moved
      ];

      rerender({ tasks: updatedTasks, teamId: 'team-a' });

      expect(result.current.getAnimationClass('Task 1')).toBe('task-persisting');
    });

    it('should return empty string for unknown tasks', () => {
      const tasks: TaskWithLayout[] = [
        createTask('1', 'Task 1', 0, 1, 0),
      ];

      const { result } = renderHook(() => useTaskAnimation(tasks, 'team-a'));

      expect(result.current.getAnimationClass('Unknown Task')).toBe('');
    });
  });
});
