import { expect, test } from 'vitest';
import { createInitialProject, getActiveTasks, projectReducer } from './projectReducer';
import type { Project, Task } from './types';

const task = (name: string): Task => ({
  name,
  team: 'Core',
  startQuarter: 0,
  endQuarter: 1,
  progress: 0,
  color: 'blue',
});

const project: Project = {
  teams: ['Core'],
  timelines: [
    { name: 'Main', tasks: [task('A'), task('B')] },
    { name: 'Alt', tasks: [task('A')] },
  ],
  activeTimeline: 'Main',
};
const names = (p: Project) => getActiveTasks(p).map((t) => t.name);

test('starts with one empty timeline and no teams', () => {
  const initial = createInitialProject();
  expect(initial.teams).toEqual([]);
  expect(initial.activeTimeline).toBe('Main Timeline');
  expect(getActiveTasks(initial)).toEqual([]);
});

test('selects and adds timelines', () => {
  expect(names(projectReducer(project, { type: 'timelineSelected', name: 'Alt' }))).toEqual(['A']);
  const added = projectReducer(project, { type: 'timelineAdded', name: 'New' });
  expect(added.activeTimeline).toBe('New');
  expect(names(added)).toEqual([]);
  expect(added.teams).toEqual(['Core']);
});

test('adds teams last', () => {
  expect(projectReducer(project, { type: 'teamAdded', name: 'Ops' }).teams).toEqual([
    'Core',
    'Ops',
  ]);
});

test('task changes affect only the active timeline and never mutate', () => {
  const before = structuredClone(project);
  const added = projectReducer(project, { type: 'taskSaved', originalName: null, task: task('C') });
  expect(names(added)).toEqual(['A', 'B', 'C']);
  const renamed = projectReducer(project, {
    type: 'taskSaved',
    originalName: 'A',
    task: task('Z'),
  });
  expect(names(renamed)).toEqual(['Z', 'B']);
  const deleted = projectReducer(project, { type: 'taskDeleted', name: 'A' });
  expect(names(deleted)).toEqual(['B']);
  for (const next of [added, renamed, deleted])
    expect(next.timelines[1]).toBe(project.timelines[1]);
  expect(project).toEqual(before);
});

test('replaces the project', () => {
  const next = createInitialProject();
  expect(projectReducer(project, { type: 'projectReplaced', project: next })).toBe(next);
});

test('has no active tasks if the active timeline is missing', () => {
  expect(getActiveTasks({ ...project, activeTimeline: 'Gone' })).toEqual([]);
});
