import { useEffect, useRef, useState } from 'react';
import { TaskWithLayout } from '@/types';

export interface TaskAnimationState {
  enteringTasks: TaskWithLayout[];
  exitingTasks: TaskWithLayout[];
  persistingTasks: TaskWithLayout[];
  getAnimationClass: (taskName: string) => string;
}

/**
 * Custom hook to track task animations when timeline switches.
 *
 * This hook tracks tasks by name (not ID) to determine:
 * - Entering tasks: Tasks that appear in the new timeline but not in the previous one
 * - Exiting tasks: Tasks that were in the previous timeline but not in the new one
 * - Persisting tasks: Tasks that exist in both timelines (may have moved position)
 *
 * The hook provides CSS class names to apply:
 * - 'task-entering': Fade in animation (opacity 0 to 1)
 * - 'task-exiting': Fade out animation (opacity 1 to 0)
 * - 'task-persisting': Position animation (smooth transform)
 *
 * Animation duration should be 2 seconds as specified in design.
 *
 * @param tasks - Current tasks with layout information
 * @param teamId - Team identifier (used to reset state on team changes)
 * @returns Animation state with entering, exiting, and persisting tasks
 */
export function useTaskAnimation(
  tasks: TaskWithLayout[],
  teamId: string
): TaskAnimationState {
  // Track previous tasks and team
  const previousTasksRef = useRef<TaskWithLayout[]>([]);
  const previousTeamRef = useRef<string>(teamId);
  const isFirstRenderRef = useRef<boolean>(true);

  // State to track animation categories
  const [enteringTasks, setEnteringTasks] = useState<TaskWithLayout[]>([]);
  const [exitingTasks, setExitingTasks] = useState<TaskWithLayout[]>([]);
  const [persistingTasks, setPersistingTasks] = useState<TaskWithLayout[]>([]);

  useEffect(() => {
    // On first render, don't animate anything
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      previousTasksRef.current = tasks;
      previousTeamRef.current = teamId;
      return;
    }

    // If team changed, reset animation state
    if (previousTeamRef.current !== teamId) {
      setEnteringTasks([]);
      setExitingTasks([]);
      setPersistingTasks([]);
      previousTasksRef.current = tasks;
      previousTeamRef.current = teamId;
      return;
    }

    // Build name-to-task maps for efficient lookup
    const previousTaskMap = new Map<string, TaskWithLayout>();
    previousTasksRef.current.forEach((task) => {
      previousTaskMap.set(task.name, task);
    });

    const currentTaskMap = new Map<string, TaskWithLayout>();
    tasks.forEach((task) => {
      currentTaskMap.set(task.name, task);
    });

    // Determine entering, exiting, and persisting tasks
    const entering: TaskWithLayout[] = [];
    const exiting: TaskWithLayout[] = [];
    const persisting: TaskWithLayout[] = [];

    // Find entering and persisting tasks
    tasks.forEach((task) => {
      if (previousTaskMap.has(task.name)) {
        // Task exists in both - it's persisting
        persisting.push(task);
      } else {
        // Task only in current - it's entering
        entering.push(task);
      }
    });

    // Find exiting tasks
    previousTasksRef.current.forEach((task) => {
      if (!currentTaskMap.has(task.name)) {
        // Task only in previous - it's exiting
        exiting.push(task);
      }
    });

    // Update state
    setEnteringTasks(entering);
    setExitingTasks(exiting);
    setPersistingTasks(persisting);

    // Update reference for next comparison
    previousTasksRef.current = tasks;
    previousTeamRef.current = teamId;
  }, [tasks, teamId]);

  /**
   * Helper function to get the appropriate CSS animation class for a task.
   *
   * @param taskName - Name of the task
   * @returns CSS class name or empty string
   */
  const getAnimationClass = (taskName: string): string => {
    if (enteringTasks.some((t) => t.name === taskName)) {
      return 'task-entering';
    }
    if (exitingTasks.some((t) => t.name === taskName)) {
      return 'task-exiting';
    }
    if (persistingTasks.some((t) => t.name === taskName)) {
      return 'task-persisting';
    }
    return '';
  };

  return {
    enteringTasks,
    exitingTasks,
    persistingTasks,
    getAnimationClass,
  };
}
