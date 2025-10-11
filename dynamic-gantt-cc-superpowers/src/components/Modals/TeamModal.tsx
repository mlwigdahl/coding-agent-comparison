import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { Modal } from './Modal';
import { useAppContext } from '@/context/AppContext';
import { validateTeamName } from '@/services/validation';

interface TeamModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TeamModal({ isOpen, onClose }: TeamModalProps) {
  const { state, addTeam } = useAppContext();
  const [teamName, setTeamName] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTeamName('');
      setErrors([]);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateTeamName(teamName, state.teams);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    addTeam(teamName.trim());
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Team"
      icon={<Users size={24} />}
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

        {/* Team Name */}
        <div>
          <label htmlFor="team-name" className="block text-sm font-medium text-gray-700 mb-1">
            Team Name
          </label>
          <input
            id="team-name"
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter team name"
            autoFocus
            data-testid="team-name-input"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
            data-testid="team-submit-button"
          >
            Save Team
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
            data-testid="team-cancel-button"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
