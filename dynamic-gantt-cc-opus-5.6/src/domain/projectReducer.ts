import type { Project, Task } from './types';

export type ProjectAction =
  | { type: 'timelineSelected'; name: string }
  | { type: 'timelineAdded'; name: string }
  | { type: 'teamAdded'; name: string }
  /** `originalName` is the task being edited, or null to insert. */
  | { type: 'taskSaved'; originalName: string | null; task: Task }
  | { type: 'taskDeleted'; name: string }
  | { type: 'projectReplaced'; project: Project };

export function createInitialProject(): Project {
  return {
    teams: [],
    timelines: [{ name: 'Main Timeline', tasks: [] }],
    activeTimeline: 'Main Timeline',
  };
}

export function getActiveTasks(project: Project): Task[] {
  return project.timelines.find((t) => t.name === project.activeTimeline)?.tasks ?? [];
}

function withActiveTasks(project: Project, update: (tasks: Task[]) => Task[]): Project {
  return {
    ...project,
    timelines: project.timelines.map((timeline) =>
      timeline.name === project.activeTimeline
        ? { ...timeline, tasks: update(timeline.tasks) }
        : timeline,
    ),
  };
}

/** Trusts its input: forms and file import have already applied the validation rules. */
export function projectReducer(project: Project, action: ProjectAction): Project {
  switch (action.type) {
    case 'timelineSelected':
      return { ...project, activeTimeline: action.name };
    case 'timelineAdded':
      return {
        ...project,
        timelines: [...project.timelines, { name: action.name, tasks: [] }],
        activeTimeline: action.name,
      };
    case 'teamAdded':
      return { ...project, teams: [...project.teams, action.name] };
    case 'taskSaved':
      return withActiveTasks(project, (tasks) =>
        action.originalName === null
          ? [...tasks, action.task]
          : tasks.map((task) => (task.name === action.originalName ? action.task : task)),
      );
    case 'taskDeleted':
      return withActiveTasks(project, (tasks) => tasks.filter((task) => task.name !== action.name));
    case 'projectReplaced':
      return action.project;
  }
}
