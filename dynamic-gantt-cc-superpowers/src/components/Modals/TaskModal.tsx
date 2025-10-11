import React, { useState, useEffect } from 'react';
import { Pen, Trash } from 'lucide-react';
import { Modal } from './Modal';
import { Task, ColorTheme } from '@/types';
import { QUARTERS } from '@/constants';
import { useAppContext } from '@/context/AppContext';
import { validateTask } from '@/services/validation';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task;
  mode: 'add' | 'edit';
}

export function TaskModal({ isOpen, onClose, task, mode }: TaskModalProps) {
  const { state, addTask, updateTask, deleteTask } = useAppContext();

  const [formData, setFormData] = useState({
    name: '',
    team: '',
    startQuarter: 'Q1 2025',
    endQuarter: 'Q1 2025',
    progress: 0,
    color: 'blue' as ColorTheme,
  });

  const [errors, setErrors] = useState<string[]>([]);

  // Initialize form data when modal opens or task changes
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && task) {
        setFormData({
          name: task.name,
          team: task.team,
          startQuarter: task.startQuarter,
          endQuarter: task.endQuarter,
          progress: task.progress,
          color: task.color,
        });
      } else {
        // Reset form for add mode
        setFormData({
          name: '',
          team: state.teams[0]?.name || '',
          startQuarter: 'Q1 2025',
          endQuarter: 'Q1 2025',
          progress: 0,
          color: 'blue',
        });
      }
      setErrors([]);
    }
  }, [isOpen, mode, task, state.teams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const activeTimeline = state.timelines.find((t) => t.id === state.activeTimelineId);
    if (!activeTimeline) {
      setErrors(['No active timeline selected']);
      return;
    }

    const validationErrors = validateTask(
      formData,
      activeTimeline,
      state.teams,
      task?.id
    );

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (mode === 'edit' && task) {
      updateTask({
        ...task,
        ...formData,
      });
    } else {
      addTask(formData);
    }

    onClose();
  };

  const handleDelete = () => {
    if (task && window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
      onClose();
    }
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Task' : 'Add Task'}
      icon={<Pen size={24} />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error Display */}
        {errors.length > 0 && (
          <div
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded"
            data-testid="error-display"
          >
            <ul className="list-disc list-inside">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Task Name */}
        <div>
          <label htmlFor="task-name" className="block text-sm font-medium text-gray-700 mb-1">
            Task Name
          </label>
          <input
            id="task-name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-name-input"
          />
        </div>

        {/* Team */}
        <div>
          <label htmlFor="task-team" className="block text-sm font-medium text-gray-700 mb-1">
            Team
          </label>
          <select
            id="task-team"
            value={formData.team}
            onChange={(e) => setFormData({ ...formData, team: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-team-select"
          >
            <option value="">Select a team</option>
            {state.teams.map((team) => (
              <option key={team.name} value={team.name}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        {/* Start Quarter */}
        <div>
          <label htmlFor="task-start-quarter" className="block text-sm font-medium text-gray-700 mb-1">
            Start Quarter
          </label>
          <select
            id="task-start-quarter"
            value={formData.startQuarter}
            onChange={(e) => setFormData({ ...formData, startQuarter: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-start-quarter-select"
          >
            {QUARTERS.map((quarter) => (
              <option key={quarter} value={quarter}>
                {quarter}
              </option>
            ))}
          </select>
        </div>

        {/* End Quarter */}
        <div>
          <label htmlFor="task-end-quarter" className="block text-sm font-medium text-gray-700 mb-1">
            End Quarter
          </label>
          <select
            id="task-end-quarter"
            value={formData.endQuarter}
            onChange={(e) => setFormData({ ...formData, endQuarter: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-end-quarter-select"
          >
            {QUARTERS.map((quarter) => (
              <option key={quarter} value={quarter}>
                {quarter}
              </option>
            ))}
          </select>
        </div>

        {/* Progress */}
        <div>
          <label htmlFor="task-progress" className="block text-sm font-medium text-gray-700 mb-1">
            Progress (%)
          </label>
          <input
            id="task-progress"
            type="number"
            min="0"
            max="100"
            value={formData.progress}
            onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-progress-input"
          />
        </div>

        {/* Color Theme */}
        <div>
          <label htmlFor="task-color" className="block text-sm font-medium text-gray-700 mb-1">
            Color Theme
          </label>
          <select
            id="task-color"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value as ColorTheme })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-testid="task-color-select"
          >
            <option value="blue">Blue</option>
            <option value="indigo">Indigo</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
            data-testid="task-submit-button"
          >
            {mode === 'edit' ? 'Update Task' : 'Add Task'}
          </button>

          {mode === 'edit' && (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors font-medium"
              data-testid="task-delete-button"
            >
              <Trash size={16} />
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
            data-testid="task-cancel-button"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
