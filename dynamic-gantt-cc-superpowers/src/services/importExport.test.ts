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
});
