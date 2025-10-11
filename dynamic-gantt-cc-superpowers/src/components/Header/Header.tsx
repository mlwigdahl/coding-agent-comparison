import { Calendar, Download, Upload } from 'lucide-react';
import { Timeline } from '@/types';

interface HeaderProps {
  timelines: Timeline[];
  activeTimelineId: string | null;
  onTimelineChange: (timelineId: string) => void;
  onAddTimeline: () => void;
  onAddTeam: () => void;
  onAddTask: () => void;
  onExport: () => void;
  onImport: () => void;
}

export function Header({
  timelines,
  activeTimelineId,
  onTimelineChange,
  onAddTimeline,
  onAddTeam,
  onAddTask,
  onExport,
  onImport,
}: HeaderProps) {
  return (
    <header className="bg-black text-white px-6 py-4 flex items-center justify-between">
      {/* Left side */}
      <div className="flex items-center gap-4">
        {/* Calendar icon */}
        <Calendar
          data-testid="calendar-icon"
          className="text-blue-500"
          size={24}
        />

        {/* Title */}
        <h1 className="font-bold text-lg whitespace-nowrap">
          Dynamic Project Timeline - Quarterly View
        </h1>

        {/* Timeline selector */}
        <select
          className="bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:outline-none focus:border-blue-500"
          value={activeTimelineId || ''}
          onChange={(e) => onTimelineChange(e.target.value)}
        >
          {timelines.map((timeline) => (
            <option key={timeline.id} value={timeline.id}>
              {timeline.name}
            </option>
          ))}
        </select>

        {/* Add timeline button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded font-bold transition-colors"
          onClick={onAddTimeline}
          aria-label="Add new timeline"
        >
          +
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Export button */}
        <button
          className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded flex items-center gap-2 transition-colors"
          onClick={onExport}
        >
          <Download data-testid="download-icon" size={18} />
          Export
        </button>

        {/* Import button */}
        <button
          className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded flex items-center gap-2 transition-colors"
          onClick={onImport}
        >
          <Upload data-testid="upload-icon" size={18} />
          Import
        </button>

        {/* Add Team button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
          onClick={onAddTeam}
        >
          + Add Team
        </button>

        {/* Add Task button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
          onClick={onAddTask}
        >
          + Add Task
        </button>
      </div>
    </header>
  );
}
