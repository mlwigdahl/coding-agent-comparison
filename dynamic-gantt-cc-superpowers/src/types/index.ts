export type ColorTheme = 'blue' | 'indigo';

export interface Task {
  id: string;
  name: string;
  team: string;
  startQuarter: string;
  endQuarter: string;
  progress: number; // 0-100
  color: ColorTheme;
}

export interface Timeline {
  id: string;
  name: string;
  tasks: Task[];
}

export interface Team {
  name: string;
}

export interface AppState {
  teams: Team[];
  timelines: Timeline[];
  activeTimelineId: string | null;
}

export interface TaskWithLayout extends Task {
  row: number;
  startIndex: number;
  endIndex: number;
}

// Legacy JSON format for import/export
export interface LegacyJSON {
  scenarios: Array<{
    name: string;
    tasks: Array<{
      name: string;
      swimlane: string;
      startQuarter: string;
      endQuarter: string;
      progress: number;
      color: ColorTheme;
    }>;
  }>;
  activeScenario: string;
  swimlanes: string[];
  exportDate: string;
}
