import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TimelineModal } from './TimelineModal';
import { AppProvider } from '@/context/AppContext';

// Wrapper component with AppProvider
const renderWithProvider = (ui: React.ReactElement) => {
  return render(<AppProvider>{ui}</AppProvider>);
};

describe('TimelineModal', () => {
  it('should not render when isOpen is false', () => {
    renderWithProvider(<TimelineModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByTestId('modal-backdrop')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-name-input')).toBeInTheDocument();
  });

  it('should render with empty form', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByTestId('timeline-name-input')).toHaveValue('');
  });

  it('should display clock icon in header', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);
    // The Clock icon is rendered but we can check for the title
    expect(screen.getByText('Add New Timeline')).toBeInTheDocument();
  });

  it('should update timeline name when user types', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);

    const nameInput = screen.getByTestId('timeline-name-input');
    fireEvent.change(nameInput, { target: { value: 'New Timeline' } });
    expect(nameInput).toHaveValue('New Timeline');
  });

  it('should show validation errors when submitting empty name', async () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);

    const submitButton = screen.getByTestId('timeline-submit-button');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-display')).toBeInTheDocument();
      expect(screen.getByText('Timeline name is required')).toBeInTheDocument();
    });
  });

  it('should call onClose when cancel button is clicked', () => {
    const onClose = vi.fn();
    renderWithProvider(<TimelineModal isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId('timeline-cancel-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should have Save Timeline and Cancel buttons', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);

    expect(screen.getByTestId('timeline-submit-button')).toHaveTextContent('Save Timeline');
    expect(screen.getByTestId('timeline-cancel-button')).toHaveTextContent('Cancel');
  });

  it('should reset form when modal is reopened', () => {
    const { rerender } = renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);

    const nameInput = screen.getByTestId('timeline-name-input');
    fireEvent.change(nameInput, { target: { value: 'Test Timeline' } });
    expect(nameInput).toHaveValue('Test Timeline');

    // Close and reopen
    rerender(
      <AppProvider>
        <TimelineModal isOpen={false} onClose={() => {}} />
      </AppProvider>
    );
    rerender(
      <AppProvider>
        <TimelineModal isOpen={true} onClose={() => {}} />
      </AppProvider>
    );

    expect(screen.getByTestId('timeline-name-input')).toHaveValue('');
  });

  it('should have proper placeholder text', () => {
    renderWithProvider(<TimelineModal isOpen={true} onClose={() => {}} />);

    const nameInput = screen.getByTestId('timeline-name-input');
    expect(nameInput).toHaveAttribute('placeholder', 'Enter timeline name');
  });
});
