import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';

describe('Header', () => {
  const mockProps = {
    timelines: [
      { id: '1', name: 'Timeline 1', tasks: [] },
      { id: '2', name: 'Timeline 2', tasks: [] },
    ],
    activeTimelineId: '1',
    onTimelineChange: vi.fn(),
    onAddTimeline: vi.fn(),
    onAddTeam: vi.fn(),
    onAddTask: vi.fn(),
    onExport: vi.fn(),
    onImport: vi.fn(),
  };

  it('should render header with black background', () => {
    const { container } = render(<Header {...mockProps} />);
    const header = container.firstChild as HTMLElement;
    expect(header).toHaveClass('bg-black');
  });

  it('should render calendar icon', () => {
    render(<Header {...mockProps} />);
    const icon = screen.getByTestId('calendar-icon');
    expect(icon).toBeInTheDocument();
  });

  it('should render title', () => {
    render(<Header {...mockProps} />);
    const title = screen.getByText('Dynamic Project Timeline - Quarterly View');
    expect(title).toBeInTheDocument();
    expect(title).toHaveClass('font-bold');
  });

  it('should render timeline selector dropdown', () => {
    render(<Header {...mockProps} />);
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue('1');
  });

  it('should render all timelines in dropdown', () => {
    render(<Header {...mockProps} />);
    const option1 = screen.getByRole('option', { name: 'Timeline 1' });
    const option2 = screen.getByRole('option', { name: 'Timeline 2' });
    expect(option1).toBeInTheDocument();
    expect(option2).toBeInTheDocument();
  });

  it('should call onTimelineChange when timeline is selected', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const select = screen.getByRole('combobox');
    await user.selectOptions(select, '2');
    expect(mockProps.onTimelineChange).toHaveBeenCalledWith('2');
  });

  it('should render add timeline button with "+" text', () => {
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Add new timeline/i });
    expect(button).toBeInTheDocument();
    expect(button.textContent).toBe('+');
  });

  it('should call onAddTimeline when add timeline button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Add new timeline/i });
    await user.click(button);
    expect(mockProps.onAddTimeline).toHaveBeenCalled();
  });

  it('should render Export button with download icon', () => {
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Export/i });
    expect(button).toBeInTheDocument();
    const icon = button.querySelector('[data-testid="download-icon"]');
    expect(icon).toBeInTheDocument();
  });

  it('should call onExport when Export button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Export/i });
    await user.click(button);
    expect(mockProps.onExport).toHaveBeenCalled();
  });

  it('should render Import button with upload icon', () => {
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Import/i });
    expect(button).toBeInTheDocument();
    const icon = button.querySelector('[data-testid="upload-icon"]');
    expect(icon).toBeInTheDocument();
  });

  it('should call onImport when Import button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /Import/i });
    await user.click(button);
    expect(mockProps.onImport).toHaveBeenCalled();
  });

  it('should render Add Team button', () => {
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /\+ Add Team/i });
    expect(button).toBeInTheDocument();
  });

  it('should call onAddTeam when Add Team button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /\+ Add Team/i });
    await user.click(button);
    expect(mockProps.onAddTeam).toHaveBeenCalled();
  });

  it('should render Add Task button', () => {
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /\+ Add Task/i });
    expect(button).toBeInTheDocument();
  });

  it('should call onAddTask when Add Task button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...mockProps} />);
    const button = screen.getByRole('button', { name: /\+ Add Task/i });
    await user.click(button);
    expect(mockProps.onAddTask).toHaveBeenCalled();
  });

  it('should render buttons in correct order (Export, Import, Add Team, Add Task)', () => {
    render(<Header {...mockProps} />);
    const buttons = screen.getAllByRole('button');
    const exportIndex = buttons.findIndex((btn) => btn.textContent?.includes('Export'));
    const importIndex = buttons.findIndex((btn) => btn.textContent?.includes('Import'));
    const addTeamIndex = buttons.findIndex((btn) => btn.textContent?.includes('Add Team'));
    const addTaskIndex = buttons.findIndex((btn) => btn.textContent?.includes('Add Task'));

    expect(exportIndex).toBeLessThan(importIndex);
    expect(importIndex).toBeLessThan(addTeamIndex);
    expect(addTeamIndex).toBeLessThan(addTaskIndex);
  });
});
