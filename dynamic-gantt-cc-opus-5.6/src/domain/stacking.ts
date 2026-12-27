import type { Task } from './types';

export interface RowAssignment {
  rowByName: Map<string, number>;
  rowCount: number;
}

/**
 * Greedy interval partitioning. Taking tasks in start order, a new row opens only when every
 * existing row is busy, so the row count is the minimum possible.
 */
export function assignRows(tasks: readonly Task[]): RowAssignment {
  const sorted = [...tasks].sort(
    (a, b) =>
      a.startQuarter - b.startQuarter || b.endQuarter - a.endQuarter || (a.name < b.name ? -1 : 1),
  );
  const rowEnds: number[] = []; // last occupied quarter in each row
  const rowByName = new Map<string, number>();
  for (const task of sorted) {
    let row = rowEnds.findIndex((end) => end < task.startQuarter);
    if (row === -1) row = rowEnds.length;
    rowEnds[row] = task.endQuarter;
    rowByName.set(task.name, row);
  }
  return { rowByName, rowCount: rowEnds.length };
}
