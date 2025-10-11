import { describe, it, expect } from 'vitest';
import { exportToLegacyJSON, importFromLegacyJSON, validateImportData } from './importExport';
import { AppState } from '@/types';

describe('exportToLegacyJSON', () => {
  it('should convert app state to legacy JSON format', () => {
    const state: AppState = {
      teams: [
        { name: 'Team A' },
        { name: 'Team B' },
      ],
      timelines: [
        {
          id: '1',
          name: 'Timeline 1',
          tasks: [
            {
              id: '1',
              name: 'Task 1',
              team: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeTimelineId: '1',
    };

    const json = exportToLegacyJSON(state);

    expect(json.scenarios).toHaveLength(1);
    expect(json.scenarios[0].name).toBe('Timeline 1');
    expect(json.scenarios[0].tasks).toHaveLength(1);
    expect(json.scenarios[0].tasks[0].swimlane).toBe('Team A');
    expect(json.swimlanes).toEqual(['Team A', 'Team B']);
    expect(json.activeScenario).toBe('Timeline 1');
    expect(json.exportDate).toBeDefined();
  });

  it('should handle empty state with no active timeline', () => {
    const state: AppState = {
      teams: [],
      timelines: [],
      activeTimelineId: null,
    };

    const json = exportToLegacyJSON(state);

    expect(json.scenarios).toHaveLength(0);
    expect(json.swimlanes).toHaveLength(0);
    expect(json.activeScenario).toBe('');
  });

  it('should handle multiple timelines', () => {
    const state: AppState = {
      teams: [{ name: 'Team A' }],
      timelines: [
        {
          id: '1',
          name: 'Timeline 1',
          tasks: [],
        },
        {
          id: '2',
          name: 'Timeline 2',
          tasks: [],
        },
      ],
      activeTimelineId: '2',
    };

    const json = exportToLegacyJSON(state);

    expect(json.scenarios).toHaveLength(2);
    expect(json.activeScenario).toBe('Timeline 2');
  });
});

describe('importFromLegacyJSON', () => {
  it('should convert legacy JSON to app state', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue' as const,
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A', 'Team B'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const state = importFromLegacyJSON(json);

    expect(state.teams).toHaveLength(2);
    expect(state.teams[0].name).toBe('Team A');
    expect(state.timelines).toHaveLength(1);
    expect(state.timelines[0].name).toBe('Timeline 1');
    expect(state.timelines[0].tasks).toHaveLength(1);
    expect(state.timelines[0].tasks[0].team).toBe('Team A');
    expect(state.activeTimelineId).toBe(state.timelines[0].id);
  });

  it('should handle empty JSON with no timelines', () => {
    const json = {
      scenarios: [],
      activeScenario: '',
      swimlanes: [],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const state = importFromLegacyJSON(json);

    expect(state.teams).toHaveLength(0);
    expect(state.timelines).toHaveLength(0);
    expect(state.activeTimelineId).toBeNull();
  });

  it('should set first timeline as active if activeScenario not found', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [],
        },
        {
          name: 'Timeline 2',
          tasks: [],
        },
      ],
      activeScenario: 'Non-existent Timeline',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const state = importFromLegacyJSON(json);

    expect(state.timelines).toHaveLength(2);
    expect(state.activeTimelineId).toBe(state.timelines[0].id);
  });
});

describe('validateImportData', () => {
  it('should pass validation for valid JSON', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors).toHaveLength(0);
  });

  it('should reject missing scenarios', () => {
    const json = {
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json as any);
    expect(errors).toContain('Missing required field: scenarios');
  });

  it('should reject invalid quarter', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q5 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('Invalid quarter');
  });

  it('should reject invalid progress', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 150,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('progress must be between 0 and 100');
  });

  it('should reject non-existent swimlane reference', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team B',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('not found in swimlanes array');
  });

  it('should reject missing swimlanes', () => {
    const json = {
      scenarios: [],
      activeScenario: 'Timeline 1',
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json as any);
    expect(errors).toContain('Missing required field: swimlanes');
  });

  it('should reject missing activeScenario', () => {
    const json = {
      scenarios: [],
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json as any);
    expect(errors).toContain('Missing required field: activeScenario');
  });

  it('should reject scenario with missing name', () => {
    const json = {
      scenarios: [
        {
          tasks: [],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('missing name');
  });

  it('should reject scenario with missing tasks array', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('missing tasks array');
  });

  it('should reject task with missing name', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('missing name');
  });

  it('should reject task with missing swimlane', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('missing swimlane');
  });

  it('should reject task with missing color', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('missing color');
  });

  it('should reject task with invalid color', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 50,
              color: 'red',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('color must be "blue" or "indigo"');
  });

  it('should reject task with non-number progress', () => {
    const json = {
      scenarios: [
        {
          name: 'Timeline 1',
          tasks: [
            {
              name: 'Task 1',
              swimlane: 'Team A',
              startQuarter: 'Q1 2025',
              endQuarter: 'Q2 2025',
              progress: 'fifty',
              color: 'blue',
            },
          ],
        },
      ],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    };

    const errors = validateImportData(json);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('progress must be a number');
  });
});
