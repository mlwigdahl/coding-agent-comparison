import { Task, TaskWithLayout } from '@/types';
import { quarterToIndex } from '@/utils/quarters';

interface Row {
  tasks: TaskWithLayout[];
  endIndex: number; // Last occupied quarter index in this row
}

export function calculateTaskLayout(tasks: Task[]): TaskWithLayout[] {
  if (tasks.length === 0) {
    return [];
  }

  // Convert tasks to include indices
  const tasksWithIndices: TaskWithLayout[] = tasks.map((task) => ({
    ...task,
    startIndex: quarterToIndex(task.startQuarter),
    endIndex: quarterToIndex(task.endQuarter),
    row: 0,
  }));

  // Sort by start quarter, then by duration (longer first)
  tasksWithIndices.sort((a, b) => {
    if (a.startIndex !== b.startIndex) {
      return a.startIndex - b.startIndex;
    }
    const durationA = a.endIndex - a.startIndex;
    const durationB = b.endIndex - b.startIndex;
    return durationB - durationA;
  });

  // Compact bin-packing algorithm
  const rows: Row[] = [];

  for (const task of tasksWithIndices) {
    // Try to find the first row where this task fits
    let placed = false;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      // Check if task starts after the last task in this row ends
      if (task.startIndex > row.endIndex) {
        // Task fits in this row
        task.row = i;
        row.endIndex = task.endIndex;
        row.tasks.push(task);
        placed = true;
        break;
      }
    }

    if (!placed) {
      // Create a new row for this task
      task.row = rows.length;
      rows.push({
        tasks: [task],
        endIndex: task.endIndex,
      });
    }
  }

  return tasksWithIndices;
}

export function overlaps(task1: TaskWithLayout, task2: TaskWithLayout): boolean {
  return !(task1.endIndex < task2.startIndex || task2.endIndex < task1.startIndex);
}
