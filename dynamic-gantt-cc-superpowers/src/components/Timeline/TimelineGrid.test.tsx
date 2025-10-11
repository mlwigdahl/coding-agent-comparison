import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineGrid } from './TimelineGrid';
import { QUARTER_WIDTH } from '@/constants';

describe('TimelineGrid', () => {
  it('should render the TimelineHeader', () => {
    render(<TimelineGrid />);
    expect(screen.getByText('Teams')).toBeInTheDocument();
  });

  it('should render with no children', () => {
    const { container } = render(<TimelineGrid />);
    expect(container.querySelector('.timeline-grid')).toBeInTheDocument();
  });

  it('should render children content in the quarter columns area', () => {
    render(
      <TimelineGrid>
        <div data-testid="test-child">Test Content</div>
      </TimelineGrid>
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should have fixed left column of 150px width', () => {
    const { container } = render(<TimelineGrid />);

    // Check for the fixed left column (150px)
    const leftColumn = container.querySelector('.w-\\[150px\\]');
    expect(leftColumn).toBeInTheDocument();
  });

  it('should calculate correct minimum width for quarter columns', () => {
    const { container } = render(<TimelineGrid />);

    // 16 quarters * 80px = 1280px
    const expectedWidth = 16 * QUARTER_WIDTH;

    // Find the element with the minWidth style
    const quarterColumnsArea = container.querySelector('[style*="min-width"]');
    expect(quarterColumnsArea).toBeInTheDocument();

    // Check if the computed style contains the expected width
    const style = quarterColumnsArea?.getAttribute('style');
    expect(style).toContain(`${expectedWidth}px`);
  });

  it('should have overflow-auto for scrolling', () => {
    const { container } = render(<TimelineGrid />);

    // Check for overflow-auto class on the scrollable container
    const scrollableContainer = container.querySelector('.overflow-auto');
    expect(scrollableContainer).toBeInTheDocument();
  });

  it('should have sticky left column with z-index', () => {
    const { container } = render(<TimelineGrid />);

    // The left column should be sticky
    const stickyColumn = container.querySelector('.sticky.left-0');
    expect(stickyColumn).toBeInTheDocument();
  });

  it('should use flexbox layout', () => {
    const { container } = render(<TimelineGrid />);

    // Main container should have flex layout
    const flexContainer = container.querySelector('.flex.flex-col');
    expect(flexContainer).toBeInTheDocument();
  });

  it('should have proper structure with header and content area', () => {
    const { container } = render(<TimelineGrid />);

    // Check that we have a timeline-grid container
    const timelineGrid = container.querySelector('.timeline-grid');
    expect(timelineGrid).toBeInTheDocument();

    // Check that we have a header
    const header = container.querySelector('.timeline-header');
    expect(header).toBeInTheDocument();

    // Check that we have a scrollable content area
    const scrollableArea = timelineGrid?.querySelector('.overflow-auto');
    expect(scrollableArea).toBeInTheDocument();
  });

  it('should render multiple children properly', () => {
    render(
      <TimelineGrid>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
        <div data-testid="child-3">Child 3</div>
      </TimelineGrid>
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
    expect(screen.getByTestId('child-3')).toBeInTheDocument();
  });
});
