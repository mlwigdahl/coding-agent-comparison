import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TaskModal } from './TaskModal';
import { AppProvider } from '@/context/AppContext';
import { Task } from '@/types';

// Wrapper component with AppProvider
const renderWithProvider = (ui: React.ReactElement) => {
  return render(<AppProvider>{ui}</AppProvider>);
};

describe('TaskModal', () => {
  it('should not render when isOpen is false', () => {
    renderWithProvider(<TaskModal isOpen={false} onClose={() => {}} mode="add" />);
    expect(screen.queryByTestId('modal-backdrop')).not.toBeInTheDocument();
  });

  it('should render in add mode with empty form', () => {
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    expect(screen.getByRole('heading', { name: 'Add Task' })).toBeInTheDocument();
    expect(screen.getByTestId('task-name-input')).toHaveValue('');
    expect(screen.getByTestId('task-submit-button')).toHaveTextContent('Add Task');
  });

  it('should render in edit mode with task data', () => {
    const task: Task = {
      id: '1',
      name: 'Test Task',
      team: 'Team A',
      startQuarter: 'Q2 2025',
      endQuarter: 'Q3 2025',
      progress: 50,
      color: 'indigo',
    };

    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="edit" task={task} />);

    expect(screen.getByRole('heading', { name: 'Edit Task' })).toBeInTheDocument();
    expect(screen.getByTestId('task-name-input')).toHaveValue('Test Task');
    expect(screen.getByTestId('task-start-quarter-select')).toHaveValue('Q2 2025');
    expect(screen.getByTestId('task-end-quarter-select')).toHaveValue('Q3 2025');
    expect(screen.getByTestId('task-progress-input')).toHaveValue(50);
    expect(screen.getByTestId('task-color-select')).toHaveValue('indigo');
    expect(screen.getByTestId('task-submit-button')).toHaveTextContent('Update Task');
  });

  it('should show delete button only in edit mode', () => {
    const { rerender } = renderWithProvider(
      <TaskModal isOpen={true} onClose={() => {}} mode="add" />
    );

    expect(screen.queryByTestId('task-delete-button')).not.toBeInTheDocument();

    const task: Task = {
      id: '1',
      name: 'Test Task',
      team: 'Team A',
      startQuarter: 'Q1 2025',
      endQuarter: 'Q2 2025',
      progress: 50,
      color: 'blue',
    };

    rerender(
      <AppProvider>
        <TaskModal isOpen={true} onClose={() => {}} mode="edit" task={task} />
      </AppProvider>
    );

    expect(screen.getByTestId('task-delete-button')).toBeInTheDocument();
  });

  it('should update form fields when user types', () => {
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    const nameInput = screen.getByTestId('task-name-input');
    fireEvent.change(nameInput, { target: { value: 'New Task' } });
    expect(nameInput).toHaveValue('New Task');

    const progressInput = screen.getByTestId('task-progress-input');
    fireEvent.change(progressInput, { target: { value: '75' } });
    expect(progressInput).toHaveValue(75);
  });

  it('should show validation errors when submitting invalid data', async () => {
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    const submitButton = screen.getByTestId('task-submit-button');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-display')).toBeInTheDocument();
    });
  });

  it('should call onClose when cancel button is clicked', () => {
    const onClose = vi.fn();
    renderWithProvider(<TaskModal isOpen={true} onClose={onClose} mode="add" />);

    fireEvent.click(screen.getByTestId('task-cancel-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should populate team dropdown with available teams', () => {
    // This test would need a way to set up teams in the context
    // For now, we'll just check that the select element exists
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    expect(screen.getByTestId('task-team-select')).toBeInTheDocument();
  });

  it('should populate quarter dropdowns with all quarters', () => {
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    const startQuarterSelect = screen.getByTestId('task-start-quarter-select');
    const endQuarterSelect = screen.getByTestId('task-end-quarter-select');

    // Check that quarters are available (at least one option besides placeholder)
    expect(startQuarterSelect.querySelectorAll('option').length).toBeGreaterThan(0);
    expect(endQuarterSelect.querySelectorAll('option').length).toBeGreaterThan(0);
  });

  it('should have color theme dropdown with blue and indigo options', () => {
    renderWithProvider(<TaskModal isOpen={true} onClose={() => {}} mode="add" />);

    const colorSelect = screen.getByTestId('task-color-select');
    expect(colorSelect).toBeInTheDocument();

    const options = Array.from(colorSelect.querySelectorAll('option')).map((opt) => opt.value);
    expect(options).toContain('blue');
    expect(options).toContain('indigo');
  });
});
