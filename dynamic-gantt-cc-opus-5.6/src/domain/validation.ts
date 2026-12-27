import type { ColorTheme, QuarterIndex, Task } from './types';

export const PROGRESS_MESSAGE = 'Enter a whole number from 0 to 100.';
export const QUARTER_ORDER_MESSAGE = 'End quarter must not be before start quarter.';

export function normalizeName(raw: string): string {
  return raw.trim();
}

/** Returns an error message, or null if the (already normalized) name is acceptable. */
export function validateName(name: string, taken: readonly string[]): string | null {
  if (name === '') return 'Name is required.';
  if (taken.includes(name)) return `"${name}" already exists.`;
  return null;
}

export function isValidProgress(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100;
}

export function parseProgress(raw: string): number | null {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const value = Number(raw);
  return isValidProgress(value) ? value : null;
}

/** Task form contents: like a Task, but progress is still the text the user typed. */
export interface TaskDraft {
  name: string;
  team: string;
  startQuarter: QuarterIndex;
  endQuarter: QuarterIndex;
  progress: string;
  color: ColorTheme;
}

export type TaskErrors = Partial<Record<keyof TaskDraft, string>>;

export type TaskValidation = { ok: true; task: Task } | { ok: false; errors: TaskErrors };

/** `otherTaskNames` must exclude the task being edited, so it can keep its own name. */
export function validateTaskDraft(
  draft: TaskDraft,
  otherTaskNames: readonly string[],
  teams: readonly string[],
): TaskValidation {
  const errors: TaskErrors = {};
  const name = normalizeName(draft.name);
  const nameError = validateName(name, otherTaskNames);
  if (nameError !== null) errors.name = nameError;
  if (!teams.includes(draft.team)) errors.team = 'Select a team.';
  if (draft.endQuarter < draft.startQuarter) errors.endQuarter = QUARTER_ORDER_MESSAGE;
  const progress = parseProgress(draft.progress);
  if (progress === null) errors.progress = PROGRESS_MESSAGE;

  if (progress === null || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, task: { ...draft, name, progress } };
}
