import React from 'react';
import { TimelineHeader } from './TimelineHeader';
import { QUARTER_WIDTH } from '@/constants';

interface TimelineGridProps {
  children?: React.ReactNode;
}

/**
 * TimelineGrid component - Main container for the timeline visualization
 * Uses CSS Grid layout with:
 * - Fixed left column (150px) for team names
 * - Quarter columns (80px each) for Q1 2025 - Q4 2028
 * - Horizontal scrolling with sticky left column
 * - Contains TimelineHeader and swimlanes (passed as children)
 */
export function TimelineGrid({ children }: TimelineGridProps) {
  // Calculate total width for the quarter columns
  // 16 quarters * 80px = 1280px
  const totalQuartersWidth = 16 * QUARTER_WIDTH;

  return (
    <div className="timeline-grid h-full flex flex-col bg-gray-50">
      {/* Header row */}
      <TimelineHeader />

      {/* Scrollable content area */}
      <div className="flex-1 overflow-auto">
        <div className="flex min-h-full">
          {/* Left column for team names - sticky */}
          <div className="w-[150px] flex-shrink-0 border-r border-gray-300 bg-white sticky left-0 z-5">
            {/* Team names will be rendered here by swimlane components */}
          </div>

          {/* Quarter columns area */}
          <div
            className="flex-1 relative"
            style={{ minWidth: `${totalQuartersWidth}px` }}
          >
            {/* Swimlanes and tasks will be rendered here as children */}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
