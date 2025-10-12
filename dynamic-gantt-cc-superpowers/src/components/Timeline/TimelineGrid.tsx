import React from 'react';
import { TimelineHeader } from './TimelineHeader';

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
  return (
    <div className="timeline-grid h-full flex flex-col bg-gray-900">
      {/* Header row */}
      <TimelineHeader />

      {/* Scrollable content area */}
      <div className="flex-1 overflow-auto">
        {/* Swimlanes and tasks will be rendered here as children */}
        {children}
      </div>
    </div>
  );
}
