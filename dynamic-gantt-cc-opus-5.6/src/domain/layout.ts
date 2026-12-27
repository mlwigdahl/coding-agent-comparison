import { QUARTER_COUNT } from './quarters';
import { assignRows } from './stacking';
import type { Task } from './types';

export const ROW_HEIGHT = 44;
export const PILL_HEIGHT = 36;
export const LANE_PADDING = 8;

export interface LaneLayout {
  team: string;
  taskCount: number;
  top: number;
  height: number;
}

export interface PillLayout {
  task: Task;
  top: number;
  leftPercent: number;
  widthPercent: number;
}

export interface GridLayout {
  lanes: LaneLayout[];
  pills: PillLayout[];
  totalHeight: number;
}

export function computeLayout(teams: readonly string[], tasks: readonly Task[]): GridLayout {
  const lanes: LaneLayout[] = [];
  const pills: PillLayout[] = [];
  let laneTop = 0;

  for (const team of teams) {
    const teamTasks = tasks.filter((task) => task.team === team);
    const { rowByName, rowCount } = assignRows(teamTasks);
    const height = Math.max(1, rowCount) * ROW_HEIGHT + 2 * LANE_PADDING;
    lanes.push({ team, taskCount: teamTasks.length, top: laneTop, height });
    for (const task of teamTasks) {
      const row = rowByName.get(task.name) ?? 0;
      pills.push({
        task,
        top: laneTop + LANE_PADDING + row * ROW_HEIGHT + (ROW_HEIGHT - PILL_HEIGHT) / 2,
        leftPercent: (task.startQuarter / QUARTER_COUNT) * 100,
        widthPercent: ((task.endQuarter - task.startQuarter + 1) / QUARTER_COUNT) * 100,
      });
    }
    laneTop += height;
  }

  // Keep this sort. A stable order across timelines stops React from moving pill DOM nodes,
  // which would cancel their CSS transitions and make them jump.
  pills.sort((a, b) => (a.task.name < b.task.name ? -1 : 1));
  return { lanes, pills, totalHeight: laneTop };
}
