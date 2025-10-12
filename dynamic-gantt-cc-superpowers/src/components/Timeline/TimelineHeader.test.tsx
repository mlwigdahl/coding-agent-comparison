import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineHeader } from './TimelineHeader';

describe('TimelineHeader', () => {
  it('should render the Teams label with icon', () => {
    render(<TimelineHeader />);
    expect(screen.getByText('Teams')).toBeInTheDocument();
  });

  it('should render all quarters from Q1 2025 to Q4 2028', () => {
    render(<TimelineHeader />);

    // Check total number of quarters rendered (16 quarters)
    // Each quarter has a Q label (Q1, Q2, Q3, Q4) which repeats
    const q1Elements = screen.getAllByText('Q1');
    const q2Elements = screen.getAllByText('Q2');
    const q3Elements = screen.getAllByText('Q3');
    const q4Elements = screen.getAllByText('Q4');

    // We have 4 years, so each Q1-Q4 appears 4 times
    expect(q1Elements).toHaveLength(4);
    expect(q2Elements).toHaveLength(4);
    expect(q3Elements).toHaveLength(4);
    expect(q4Elements).toHaveLength(4);

    // Check that we have years from 2025 to 2028
    expect(screen.getAllByText('2025').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2028').length).toBeGreaterThan(0);
  });

  it('should render year labels for each quarter', () => {
    render(<TimelineHeader />);

    // Check that all years are present
    expect(screen.getAllByText('2025').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2026').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2027').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2028').length).toBeGreaterThan(0);
  });

  it('should apply year separator styling to Q1 columns', () => {
    const { container } = render(<TimelineHeader />);

    // Check that we have border styling for Q1 columns (year separators)
    const yearSeparators = container.querySelectorAll('.border-l-2.border-gray-600');

    // We have 4 Q1 columns (one for each year: 2025, 2026, 2027, 2028)
    expect(yearSeparators.length).toBe(4);
  });

  it('should use fixed width for the Teams column', () => {
    const { container } = render(<TimelineHeader />);

    // The Teams column should have w-[150px] class
    const teamsColumn = container.querySelector('.w-\\[150px\\]');
    expect(teamsColumn).toBeInTheDocument();
  });

  it('should display quarters in bold and years in smaller gray text', () => {
    const { container } = render(<TimelineHeader />);

    // Check for bold quarter labels
    const boldElements = container.querySelectorAll('.font-bold');
    expect(boldElements.length).toBeGreaterThan(0);

    // Check for gray year labels (updated to text-gray-400 for dark theme)
    const grayElements = container.querySelectorAll('.text-gray-400');
    expect(grayElements.length).toBeGreaterThan(0);
  });
});
