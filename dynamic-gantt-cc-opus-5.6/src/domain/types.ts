export type ColorTheme = 'blue' | 'indigo';

/** 0 = Q1 2025 ... 15 = Q4 2028 */
export type QuarterIndex = number;

export interface Task {
  name: string;
  team: string;
  startQuarter: QuarterIndex;
  /** Inclusive. */
  endQuarter: QuarterIndex;
  /** Integer from 0 to 100. */
  progress: number;
  color: ColorTheme;
}

export interface Timeline {
  name: string;
  tasks: Task[];
}

export interface Project {
  /** Display order; shared by all timelines. */
  teams: string[];
  /** Always at least one. */
  timelines: Timeline[];
  /** Always the name of an existing timeline. */
  activeTimeline: string;
}
