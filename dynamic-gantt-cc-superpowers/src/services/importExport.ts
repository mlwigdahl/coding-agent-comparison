import { AppState, LegacyJSON, Timeline, Team } from '@/types';
import { QUARTERS } from '@/constants';

export function exportToLegacyJSON(state: AppState): LegacyJSON {
  const scenarios = state.timelines.map((timeline) => ({
    name: timeline.name,
    tasks: timeline.tasks.map((task) => ({
      name: task.name,
      swimlane: task.team,
      startQuarter: task.startQuarter,
      endQuarter: task.endQuarter,
      progress: task.progress,
      color: task.color,
    })),
  }));

  const activeTimeline = state.timelines.find((t) => t.id === state.activeTimelineId);

  return {
    scenarios,
    activeScenario: activeTimeline?.name || '',
    swimlanes: state.teams.map((t) => t.name),
    exportDate: new Date().toISOString(),
  };
}

export function importFromLegacyJSON(json: LegacyJSON): AppState {
  // Create teams from swimlanes
  const teams: Team[] = json.swimlanes.map((name) => ({ name }));

  // Create timelines from scenarios
  const timelines: Timeline[] = json.scenarios.map((scenario, index) => {
    const timeline: Timeline = {
      id: `timeline-${index}`,
      name: scenario.name,
      tasks: scenario.tasks.map((task, taskIndex) => ({
        id: `task-${index}-${taskIndex}`,
        name: task.name,
        team: task.swimlane,
        startQuarter: task.startQuarter,
        endQuarter: task.endQuarter,
        progress: task.progress,
        color: task.color,
      })),
    };
    return timeline;
  });

  // Find active timeline
  const activeTimeline = timelines.find((t) => t.name === json.activeScenario);
  const activeTimelineId = activeTimeline?.id || (timelines[0]?.id ?? null);

  return {
    teams,
    timelines,
    activeTimelineId,
  };
}

export function validateImportData(json: any): string[] {
  const errors: string[] = [];

  // Check required top-level fields
  if (!json.scenarios || !Array.isArray(json.scenarios)) {
    errors.push('Missing required field: scenarios');
  }

  if (!json.swimlanes || !Array.isArray(json.swimlanes)) {
    errors.push('Missing required field: swimlanes');
  }

  if (!json.activeScenario) {
    errors.push('Missing required field: activeScenario');
  }

  if (errors.length > 0) {
    return errors; // Early return if structure is invalid
  }

  // Validate each scenario
  json.scenarios.forEach((scenario: any, scenarioIndex: number) => {
    if (!scenario.name) {
      errors.push(`Scenario ${scenarioIndex}: missing name`);
    }

    if (!scenario.tasks || !Array.isArray(scenario.tasks)) {
      errors.push(`Scenario ${scenarioIndex}: missing tasks array`);
      return;
    }

    // Validate each task
    scenario.tasks.forEach((task: any, taskIndex: number) => {
      const prefix = `Scenario "${scenario.name}" Task ${taskIndex}`;

      if (!task.name) {
        errors.push(`${prefix}: missing name`);
      }

      if (!task.swimlane) {
        errors.push(`${prefix}: missing swimlane`);
      } else if (!json.swimlanes.includes(task.swimlane)) {
        errors.push(`${prefix}: swimlane "${task.swimlane}" not found in swimlanes array`);
      }

      if (!task.startQuarter) {
        errors.push(`${prefix}: missing startQuarter`);
      } else if (!QUARTERS.includes(task.startQuarter)) {
        errors.push(`${prefix}: Invalid quarter "${task.startQuarter}"`);
      }

      if (!task.endQuarter) {
        errors.push(`${prefix}: missing endQuarter`);
      } else if (!QUARTERS.includes(task.endQuarter)) {
        errors.push(`${prefix}: Invalid quarter "${task.endQuarter}"`);
      }

      if (task.progress === undefined || task.progress === null) {
        errors.push(`${prefix}: missing progress`);
      } else if (typeof task.progress !== 'number') {
        errors.push(`${prefix}: progress must be a number`);
      } else if (task.progress < 0 || task.progress > 100) {
        errors.push(`${prefix}: progress must be between 0 and 100`);
      }

      if (!task.color) {
        errors.push(`${prefix}: missing color`);
      } else if (task.color !== 'blue' && task.color !== 'indigo') {
        errors.push(`${prefix}: color must be "blue" or "indigo"`);
      }
    });
  });

  return errors;
}
