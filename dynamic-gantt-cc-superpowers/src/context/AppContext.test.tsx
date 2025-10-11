import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AppProvider, useAppContext } from './AppContext';

describe('AppContext', () => {
  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    expect(result.current.state.teams).toEqual([]);
    expect(result.current.state.timelines).toEqual([]);
    expect(result.current.state.activeTimelineId).toBeNull();
  });

  it('should add a team', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    act(() => {
      result.current.addTeam('Team A');
    });

    expect(result.current.state.teams).toHaveLength(1);
    expect(result.current.state.teams[0].name).toBe('Team A');
  });

  it('should add a timeline', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    act(() => {
      result.current.addTimeline('Timeline 1');
    });

    expect(result.current.state.timelines).toHaveLength(1);
    expect(result.current.state.timelines[0].name).toBe('Timeline 1');
    expect(result.current.state.activeTimelineId).toBe(result.current.state.timelines[0].id);
  });

  it('should add a task to active timeline', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    act(() => {
      result.current.addTeam('Team A');
      result.current.addTimeline('Timeline 1');
      result.current.addTask({
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      });
    });

    const timeline = result.current.state.timelines[0];
    expect(timeline.tasks).toHaveLength(1);
    expect(timeline.tasks[0].name).toBe('Task 1');
  });

  it('should delete a team and its tasks', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    act(() => {
      result.current.addTeam('Team A');
      result.current.addTimeline('Timeline 1');
      result.current.addTask({
        name: 'Task 1',
        team: 'Team A',
        startQuarter: 'Q1 2025',
        endQuarter: 'Q2 2025',
        progress: 50,
        color: 'blue',
      });
    });

    act(() => {
      result.current.deleteTeam('Team A');
    });

    expect(result.current.state.teams).toHaveLength(0);
    expect(result.current.state.timelines[0].tasks).toHaveLength(0);
  });

  it('should switch active timeline', () => {
    const { result } = renderHook(() => useAppContext(), {
      wrapper: AppProvider,
    });

    act(() => {
      result.current.addTimeline('Timeline 1');
      result.current.addTimeline('Timeline 2');
    });

    const timeline2Id = result.current.state.timelines[1].id;

    act(() => {
      result.current.setActiveTimeline(timeline2Id);
    });

    expect(result.current.state.activeTimelineId).toBe(timeline2Id);
  });
});
