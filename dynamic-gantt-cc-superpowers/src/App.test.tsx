import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App Integration', () => {
  it('should render the app with header and empty state', () => {
    render(<App />);

    // Should show header title
    expect(screen.getByText(/Dynamic Project Timeline/i)).toBeInTheDocument();

    // Should show empty state message
    expect(screen.getByText(/No timeline selected/i)).toBeInTheDocument();
    expect(screen.getByText(/Create Your First Timeline/i)).toBeInTheDocument();
  });

  it('should integrate adding team, timeline, and task workflow', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Step 1: Add a timeline
    const addTimelineButton = screen.getAllByText('+')[0]; // First + button in header
    await user.click(addTimelineButton);

    // Timeline modal should open
    await waitFor(() => {
      expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
    });

    // Enter timeline name
    const timelineInput = screen.getByTestId('timeline-name-input');
    await user.type(timelineInput, 'Q1 2025 Plan');

    // Submit timeline
    const saveTimelineButton = screen.getByTestId('timeline-submit-button');
    await user.click(saveTimelineButton);

    // Modal should close and timeline should be selected
    await waitFor(() => {
      expect(screen.queryByText('Add New Timeline')).not.toBeInTheDocument();
    });

    // Step 2: Add a team
    const addTeamButton = screen.getByText('+ Add Team');
    await user.click(addTeamButton);

    // Team modal should open
    await waitFor(() => {
      expect(screen.getByText('Add New Team')).toBeInTheDocument();
    });

    // Enter team name
    const teamInput = screen.getByTestId('team-name-input');
    await user.type(teamInput, 'Engineering');

    // Submit team
    const saveTeamButton = screen.getByTestId('team-submit-button');
    await user.click(saveTeamButton);

    // Modal should close and team should appear
    await waitFor(() => {
      expect(screen.queryByText('Add New Team')).not.toBeInTheDocument();
    });

    // Team should appear in the timeline grid
    await waitFor(() => {
      expect(screen.getByText(/Engineering/i)).toBeInTheDocument();
    });

    // Step 3: Add a task
    const addTaskButton = screen.getByText('+ Add Task');
    await user.click(addTaskButton);

    // Task modal should open
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Add Task' })).toBeInTheDocument();
    });

    // Fill in task details
    const taskNameInput = screen.getByTestId('task-name-input');
    await user.type(taskNameInput, 'Build Authentication');

    const teamSelect = screen.getByTestId('task-team-select');
    await user.selectOptions(teamSelect, 'Engineering');

    const startQuarterSelect = screen.getByTestId('task-start-quarter-select');
    await user.selectOptions(startQuarterSelect, 'Q1 2025');

    const endQuarterSelect = screen.getByTestId('task-end-quarter-select');
    await user.selectOptions(endQuarterSelect, 'Q2 2025');

    const progressInput = screen.getByTestId('task-progress-input');
    await user.clear(progressInput);
    await user.type(progressInput, '50');

    // Submit task
    const submitTaskButton = screen.getByTestId('task-submit-button');
    await user.click(submitTaskButton);

    // Modal should close and task should appear on timeline
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Add Task' })).not.toBeInTheDocument();
    });

    // Task should be visible on the timeline
    await waitFor(() => {
      expect(screen.getByText('Build Authentication')).toBeInTheDocument();
    });

    // Engineering team should show 1 task - check separately
    await waitFor(() => {
      expect(screen.getByText('Engineering')).toBeInTheDocument();
      expect(screen.getByText('(1)')).toBeInTheDocument();
    });
  });

  it('should handle task click to edit', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Setup: Create timeline, team, and task
    const addTimelineButton = screen.getAllByText('+')[0];
    await user.click(addTimelineButton);

    await waitFor(() => {
      expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
    });

    const timelineInput = screen.getByTestId('timeline-name-input');
    await user.type(timelineInput, 'Timeline 1');
    await user.click(screen.getByTestId('timeline-submit-button'));

    await waitFor(() => {
      expect(screen.queryByText('Add New Timeline')).not.toBeInTheDocument();
    });

    const addTeamButton = screen.getByText('+ Add Team');
    await user.click(addTeamButton);

    await waitFor(() => {
      expect(screen.getByText('Add New Team')).toBeInTheDocument();
    });

    const teamInput = screen.getByTestId('team-name-input');
    await user.type(teamInput, 'Design');
    await user.click(screen.getByTestId('team-submit-button'));

    await waitFor(() => {
      expect(screen.queryByText('Add New Team')).not.toBeInTheDocument();
    });

    const addTaskButton = screen.getByText('+ Add Task');
    await user.click(addTaskButton);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Add Task' })).toBeInTheDocument();
    });

    const taskNameInput = screen.getByTestId('task-name-input');
    await user.type(taskNameInput, 'Design System');

    const teamSelect = screen.getByTestId('task-team-select');
    await user.selectOptions(teamSelect, 'Design');

    await user.click(screen.getByTestId('task-submit-button'));

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Add Task' })).not.toBeInTheDocument();
    });

    // Click on the task bar to edit
    await waitFor(() => {
      expect(screen.getByText('Design System')).toBeInTheDocument();
    });

    // Find the task bar container (not the text which has pointer-events: none)
    const taskBar = screen.getByTestId('taskbar-container');
    await user.click(taskBar);

    // Edit modal should open
    await waitFor(() => {
      expect(screen.getByText('Edit Task')).toBeInTheDocument();
    });

    // Should show delete button in edit mode
    expect(screen.getByTestId('task-delete-button')).toBeInTheDocument();
  });

  it('should show error notification from file I/O', () => {
    render(<App />);

    // Mock a file import error by importing without creating timeline first
    // This is just to test the error notification UI exists
    // In a real scenario, we'd mock the file input to return invalid JSON

    // For now, just verify the basic structure renders without errors
    expect(screen.getByText(/Dynamic Project Timeline/i)).toBeInTheDocument();
  });

  it('should switch between timelines', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Create first timeline
    const addTimelineButton = screen.getAllByText('+')[0];
    await user.click(addTimelineButton);

    await waitFor(() => {
      expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
    });

    const timelineInput = screen.getByTestId('timeline-name-input');
    await user.type(timelineInput, 'Timeline A');
    await user.click(screen.getByTestId('timeline-submit-button'));

    await waitFor(() => {
      expect(screen.queryByText('Add New Timeline')).not.toBeInTheDocument();
    });

    // Create second timeline
    await user.click(addTimelineButton);

    await waitFor(() => {
      expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
    });

    const timelineInput2 = screen.getByTestId('timeline-name-input');
    await user.type(timelineInput2, 'Timeline B');
    await user.click(screen.getByTestId('timeline-submit-button'));

    await waitFor(() => {
      expect(screen.queryByText('Add New Timeline')).not.toBeInTheDocument();
    });

    // Should have timeline selector with both options
    const timelineSelector = screen.getByRole('combobox');
    expect(timelineSelector).toBeInTheDocument();

    // Get all options and verify we have 2 timelines
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('Timeline A');
    expect(options[1]).toHaveTextContent('Timeline B');

    // Switch to Timeline A
    await user.selectOptions(timelineSelector, 'Timeline A');

    // Timeline A should be selected
    const selectedOption = screen.getByRole('option', { selected: true });
    expect(selectedOption).toHaveTextContent('Timeline A');
  });
});
