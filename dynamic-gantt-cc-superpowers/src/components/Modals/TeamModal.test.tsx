import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TeamModal } from './TeamModal';
import { AppProvider } from '@/context/AppContext';

// Wrapper component with AppProvider
const renderWithProvider = (ui: React.ReactElement) => {
  return render(<AppProvider>{ui}</AppProvider>);
};

describe('TeamModal', () => {
  it('should not render when isOpen is false', () => {
    renderWithProvider(<TeamModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByTestId('modal-backdrop')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Add New Team')).toBeInTheDocument();
    expect(screen.getByTestId('team-name-input')).toBeInTheDocument();
  });

  it('should render with empty form', () => {
    renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByTestId('team-name-input')).toHaveValue('');
  });

  it('should update team name when user types', () => {
    renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);

    const nameInput = screen.getByTestId('team-name-input');
    fireEvent.change(nameInput, { target: { value: 'New Team' } });
    expect(nameInput).toHaveValue('New Team');
  });

  it('should show validation errors when submitting empty name', async () => {
    renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);

    const submitButton = screen.getByTestId('team-submit-button');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-display')).toBeInTheDocument();
      expect(screen.getByText('Team name is required')).toBeInTheDocument();
    });
  });

  it('should call onClose when cancel button is clicked', () => {
    const onClose = vi.fn();
    renderWithProvider(<TeamModal isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId('team-cancel-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should have Save Team and Cancel buttons', () => {
    renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);

    expect(screen.getByTestId('team-submit-button')).toHaveTextContent('Save Team');
    expect(screen.getByTestId('team-cancel-button')).toHaveTextContent('Cancel');
  });

  it('should reset form when modal is reopened', () => {
    const { rerender } = renderWithProvider(<TeamModal isOpen={true} onClose={() => {}} />);

    const nameInput = screen.getByTestId('team-name-input');
    fireEvent.change(nameInput, { target: { value: 'Test Team' } });
    expect(nameInput).toHaveValue('Test Team');

    // Close and reopen
    rerender(
      <AppProvider>
        <TeamModal isOpen={false} onClose={() => {}} />
      </AppProvider>
    );
    rerender(
      <AppProvider>
        <TeamModal isOpen={true} onClose={() => {}} />
      </AppProvider>
    );

    expect(screen.getByTestId('team-name-input')).toHaveValue('');
  });
});
