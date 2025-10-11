import { describe, it, expect } from 'vitest';
import { validateTask, validateTeamName, validateTimelineName } from './validation';
import { Task, Timeline, Team } from '@/types';

describe('validateTask', () => {
  const mockTimeline: Timeline = {
    id: '1',
    name: 'Test Timeline',
    tasks: [
      {
        id: '1',
        name: 'Existing Task',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      },
    ],
  };

  const mockTeams: Team[] = [
    { name: 'Team A' },
    { name: 'Team B' },
  ];

  it('should pass validation for valid task', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toHaveLength(0);
  });

  it('should reject empty name', () => {
    const task: Partial<Task> = {
      name: '',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Task name is required');
  });

  it('should reject duplicate name in same team', () => {
    const task: Partial<Task> = {
      name: 'Existing Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('A task with this name already exists in this team');
  });

  it('should allow duplicate name in different team', () => {
    const task: Partial<Task> = {
      name: 'Existing Task',
      team: 'Team B',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toHaveLength(0);
  });

  it('should reject end quarter before start quarter', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q4 2025',
      endQuarter: 'Q1 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('End quarter must be after or equal to start quarter');
  });

  it('should reject progress < 0', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: -1,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Progress must be between 0 and 100');
  });

  it('should reject progress > 100', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 101,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Progress must be between 0 and 100');
  });

  it('should reject non-existent team', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Non-existent Team',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Team does not exist');
  });

  it('should trim whitespace from name', () => {
    const task: Partial<Task> = {
      name: '  New Task  ',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toHaveLength(0);
    expect(task.name).toBe('New Task');
  });

  it('should reject missing team', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Team is required');
  });

  it('should reject missing startQuarter', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Start quarter is required');
  });

  it('should reject missing endQuarter', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('End quarter is required');
  });

  it('should reject missing color', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Color is required');
  });

  it('should reject task with invalid quarter format', () => {
    const task: Partial<Task> = {
      name: 'New Task',
      team: 'Team A',
      startQuarter: 'Q5 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams);
    expect(errors).toContain('Invalid quarter value');
  });

  it('should allow updating existing task with same name using excludeId', () => {
    const task: Partial<Task> = {
      name: 'Existing Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    const errors = validateTask(task, mockTimeline, mockTeams, '1');
    expect(errors).toHaveLength(0);
  });
});

describe('validateTeamName', () => {
  const mockTeams: Team[] = [
    { name: 'Team A' },
    { name: 'Team B' },
  ];

  it('should pass validation for unique name', () => {
    const errors = validateTeamName('Team C', mockTeams);
    expect(errors).toHaveLength(0);
  });

  it('should reject empty name', () => {
    const errors = validateTeamName('', mockTeams);
    expect(errors).toContain('Team name is required');
  });

  it('should reject duplicate name', () => {
    const errors = validateTeamName('Team A', mockTeams);
    expect(errors).toContain('A team with this name already exists');
  });

  it('should allow updating existing team with excludeName', () => {
    const errors = validateTeamName('Team A', mockTeams, 'Team A');
    expect(errors).toHaveLength(0);
  });

  it('should trim whitespace from team name', () => {
    const errors = validateTeamName('  Team C  ', mockTeams);
    expect(errors).toHaveLength(0);
  });
});

describe('validateTimelineName', () => {
  const mockTimelines: Timeline[] = [
    { id: '1', name: 'Timeline A', tasks: [] },
    { id: '2', name: 'Timeline B', tasks: [] },
  ];

  it('should pass validation for unique name', () => {
    const errors = validateTimelineName('Timeline C', mockTimelines);
    expect(errors).toHaveLength(0);
  });

  it('should reject empty name', () => {
    const errors = validateTimelineName('', mockTimelines);
    expect(errors).toContain('Timeline name is required');
  });

  it('should reject duplicate name', () => {
    const errors = validateTimelineName('Timeline A', mockTimelines);
    expect(errors).toContain('A timeline with this name already exists');
  });

  it('should allow updating existing timeline with excludeId', () => {
    const errors = validateTimelineName('Timeline A', mockTimelines, '1');
    expect(errors).toHaveLength(0);
  });

  it('should trim whitespace from timeline name', () => {
    const errors = validateTimelineName('  Timeline C  ', mockTimelines);
    expect(errors).toHaveLength(0);
  });
});
