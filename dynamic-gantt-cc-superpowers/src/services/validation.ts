import { Task, Timeline, Team } from '@/types';
import { quarterToIndex } from '@/utils/quarters';

export type ValidationError = string;

export function validateTask(
  task: Partial<Task>,
  timeline: Timeline,
  teams: Team[],
  excludeId?: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Trim whitespace from name
  if (task.name !== undefined) {
    task.name = task.name.trim();
  }

  // Required fields
  if (!task.name) {
    errors.push('Task name is required');
  }

  if (!task.team) {
    errors.push('Team is required');
  }

  if (!task.startQuarter) {
    errors.push('Start quarter is required');
  }

  if (!task.endQuarter) {
    errors.push('End quarter is required');
  }

  if (task.progress === undefined || task.progress === null) {
    errors.push('Progress is required');
  }

  if (!task.color) {
    errors.push('Color is required');
  }

  // Name uniqueness within team/timeline
  if (task.name && task.team) {
    const duplicate = timeline.tasks.find(
      (t) =>
        t.name === task.name &&
        t.team === task.team &&
        t.id !== excludeId
    );
    if (duplicate) {
      errors.push('A task with this name already exists in this team');
    }
  }

  // Quarter validation
  if (task.startQuarter && task.endQuarter) {
    try {
      const startIndex = quarterToIndex(task.startQuarter);
      const endIndex = quarterToIndex(task.endQuarter);
      if (endIndex < startIndex) {
        errors.push('End quarter must be after or equal to start quarter');
      }
    } catch (e) {
      errors.push('Invalid quarter value');
    }
  }

  // Progress validation
  if (task.progress !== undefined && task.progress !== null) {
    if (task.progress < 0 || task.progress > 100) {
      errors.push('Progress must be between 0 and 100');
    }
  }

  // Team existence
  if (task.team) {
    const teamExists = teams.some((t) => t.name === task.team);
    if (!teamExists) {
      errors.push('Team does not exist');
    }
  }

  return errors;
}

export function validateTeamName(
  name: string,
  teams: Team[],
  excludeName?: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  const trimmedName = name.trim();

  if (!trimmedName) {
    errors.push('Team name is required');
  }

  const duplicate = teams.find((t) => t.name === trimmedName && t.name !== excludeName);
  if (duplicate) {
    errors.push('A team with this name already exists');
  }

  return errors;
}

export function validateTimelineName(
  name: string,
  timelines: Timeline[],
  excludeId?: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  const trimmedName = name.trim();

  if (!trimmedName) {
    errors.push('Timeline name is required');
  }

  const duplicate = timelines.find((t) => t.name === trimmedName && t.id !== excludeId);
  if (duplicate) {
    errors.push('A timeline with this name already exists');
  }

  return errors;
}
