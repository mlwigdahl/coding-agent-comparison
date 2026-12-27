import { formatQuarter, parseQuarter } from './quarters';
import type { ColorTheme, Project, Task, Timeline } from './types';
import { isValidProgress, normalizeName, validateName } from './validation';

export type ParseResult = { ok: true; project: Project } | { ok: false; errors: string[] };

type JsonObject = Record<string, unknown>;

export function serializeProject(project: Project, now: Date): string {
  const file = {
    scenarios: project.timelines.map((timeline) => ({
      name: timeline.name,
      tasks: timeline.tasks.map((task) => ({
        name: task.name,
        swimlane: task.team,
        startQuarter: formatQuarter(task.startQuarter),
        endQuarter: formatQuarter(task.endQuarter),
        progress: task.progress,
        color: task.color,
      })),
    })),
    activeScenario: project.activeTimeline,
    swimlanes: project.teams,
    exportDate: now.toISOString(),
  };
  return JSON.stringify(file, null, 2);
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isColorTheme(value: unknown): value is ColorTheme {
  return value === 'blue' || value === 'indigo';
}

/** Vets the whole file and reports every problem found, not just the first. */
export function parseProjectFile(text: string): ParseResult {
  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['The file is not valid JSON.'] };
  }
  if (!isObject(root)) return { ok: false, errors: ['The file must contain a JSON object.'] };

  const errors: string[] = [];

  /** Checks a name and, if usable, records it in `taken`. */
  function readName(value: unknown, path: string, taken: string[]): string {
    if (typeof value !== 'string') {
      errors.push(`${path}: must be text.`);
      return '';
    }
    if (value !== normalizeName(value)) {
      errors.push(`${path}: must not have leading or trailing spaces.`);
      return value;
    }
    const error = validateName(value, taken);
    if (error === null) taken.push(value);
    else errors.push(`${path}: ${error}`);
    return value;
  }

  function readQuarter(value: unknown, path: string): number | null {
    const index = typeof value === 'string' ? parseQuarter(value) : null;
    if (index === null) errors.push(`${path}: must be a quarter from "Q1 2025" to "Q4 2028".`);
    return index;
  }

  function readTask(value: unknown, path: string, taskNames: string[]): Task | null {
    if (!isObject(value)) {
      errors.push(`${path}: must be an object.`);
      return null;
    }
    const name = readName(value.name, `${path}.name`, taskNames);
    const { swimlane, progress, color } = value;
    const hasTeam = typeof swimlane === 'string' && declaredTeams.includes(swimlane);
    if (!hasTeam) errors.push(`${path}.swimlane: must be one of the listed swimlanes.`);
    const startQuarter = readQuarter(value.startQuarter, `${path}.startQuarter`);
    const endQuarter = readQuarter(value.endQuarter, `${path}.endQuarter`);
    if (startQuarter !== null && endQuarter !== null && endQuarter < startQuarter) {
      errors.push(`${path}.endQuarter: must not be before startQuarter.`);
    }
    const hasProgress = isValidProgress(progress);
    if (!hasProgress) errors.push(`${path}.progress: must be a whole number from 0 to 100.`);
    const hasColor = isColorTheme(color);
    if (!hasColor) errors.push(`${path}.color: must be "blue" or "indigo".`);

    if (!hasTeam || startQuarter === null || endQuarter === null || !hasProgress || !hasColor) {
      return null;
    }
    return { name, team: swimlane, startQuarter, endQuarter, progress, color };
  }

  const { swimlanes, scenarios, activeScenario, exportDate } = root;
  // Tasks are checked against every listed swimlane, so one bad swimlane name is reported once.
  const declaredTeams: unknown[] = Array.isArray(swimlanes) ? swimlanes : [];
  const teams: string[] = [];
  if (!Array.isArray(swimlanes)) errors.push('swimlanes: must be a list.');
  declaredTeams.forEach((team, i) => readName(team, `swimlanes[${i}]`, teams));

  const timelines: Timeline[] = [];
  const timelineNames: string[] = [];
  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    errors.push('scenarios: must be a list with at least one scenario.');
  } else {
    scenarios.forEach((scenario: unknown, i) => {
      const path = `scenarios[${i}]`;
      if (!isObject(scenario)) {
        errors.push(`${path}: must be an object.`);
        return;
      }
      const name = readName(scenario.name, `${path}.name`, timelineNames);
      if (!Array.isArray(scenario.tasks)) {
        errors.push(`${path}.tasks: must be a list.`);
        return;
      }
      const taskNames: string[] = [];
      const tasks = scenario.tasks
        .map((task: unknown, j) => readTask(task, `${path}.tasks[${j}]`, taskNames))
        .filter((task) => task !== null);
      timelines.push({ name, tasks });
    });
  }

  const hasActive = typeof activeScenario === 'string' && timelineNames.includes(activeScenario);
  if (!hasActive) errors.push('activeScenario: must be the name of one of the scenarios.');
  if (
    exportDate !== undefined &&
    (typeof exportDate !== 'string' || Number.isNaN(Date.parse(exportDate)))
  ) {
    errors.push('exportDate: must be a date.');
  }

  if (errors.length > 0 || !hasActive) return { ok: false, errors };
  return { ok: true, project: { teams, timelines, activeTimeline: activeScenario } };
}
