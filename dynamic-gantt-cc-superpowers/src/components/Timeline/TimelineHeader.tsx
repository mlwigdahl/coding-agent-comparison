import { Users } from 'lucide-react';
import { QUARTERS, QUARTER_WIDTH } from '@/constants';

/**
 * TimelineHeader component - renders the header row with "Teams" label and quarter columns
 * Displays quarters from Q1 2025 to Q4 2028 with year separators
 */
export function TimelineHeader() {
  return (
    <div className="timeline-header bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
      <div className="flex">
        {/* Fixed left column - Teams */}
        <div className="w-[150px] flex-shrink-0 border-r border-gray-700 px-4 py-3 flex items-center gap-2 font-semibold bg-gray-800 text-gray-100">
          <Users className="w-4 h-4 text-blue-400" />
          <span>Teams</span>
        </div>

        {/* Scrollable quarter columns */}
        <div className="flex overflow-x-auto bg-gray-800">
          {QUARTERS.map((quarter) => {
            const [q, year] = quarter.split(' ');
            const isFirstQuarterOfYear = q === 'Q1';

            return (
              <div
                key={quarter}
                className={`flex-shrink-0 px-2 py-3 text-center text-gray-100 ${
                  isFirstQuarterOfYear ? 'border-l-2 border-gray-600' : ''
                }`}
                style={{ width: `${QUARTER_WIDTH}px` }}
              >
                <div className="font-bold text-sm">{q}</div>
                <div className="text-xs text-gray-400">{year}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
