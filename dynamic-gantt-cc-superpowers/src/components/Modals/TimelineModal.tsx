import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { Modal } from './Modal';
import { useAppContext } from '@/context/AppContext';
import { validateTimelineName } from '@/services/validation';

interface TimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TimelineModal({ isOpen, onClose }: TimelineModalProps) {
  const { state, addTimeline } = useAppContext();
  const [timelineName, setTimelineName] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimelineName('');
      setErrors([]);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateTimelineName(timelineName, state.timelines);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    addTimeline(timelineName.trim());
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Timeline"
      icon={<Clock size={24} />}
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

        {/* Timeline Name */}
        <div>
          <label htmlFor="timeline-name" className="block text-sm font-medium text-gray-700 mb-1">
            Timeline Name
          </label>
          <input
            id="timeline-name"
            type="text"
            value={timelineName}
            onChange={(e) => setTimelineName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter timeline name"
            autoFocus
            data-testid="timeline-name-input"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
            data-testid="timeline-submit-button"
          >
            Save Timeline
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
            data-testid="timeline-cancel-button"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
