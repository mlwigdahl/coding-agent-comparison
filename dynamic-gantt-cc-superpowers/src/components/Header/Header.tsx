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
    <header className="bg-black text-white px-4 py-3 flex items-center justify-between gap-3">
      {/* Left side */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Calendar icon */}
        <Calendar
          data-testid="calendar-icon"
          className="text-blue-500 flex-shrink-0"
          size={20}
        />

        {/* Title */}
        <h1 className="font-bold text-sm whitespace-nowrap">
          Dynamic Project Timeline - Quarterly View
        </h1>

        {/* Timeline selector */}
        <select
          className="bg-gray-800 text-white px-2 py-1.5 rounded border border-gray-700 select-hover min-w-[120px] text-sm"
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
          className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded font-bold btn-hover text-sm"
          onClick={onAddTimeline}
          aria-label="Add new timeline"
        >
          +
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Export button */}
        <button
          className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded flex items-center gap-1.5 btn-hover text-sm whitespace-nowrap"
          onClick={onExport}
          data-testid="export-button"
        >
          <Download data-testid="download-icon" size={16} />
          <span>Export</span>
        </button>

        {/* Import button */}
        <button
          className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded flex items-center gap-1.5 btn-hover text-sm whitespace-nowrap"
          onClick={onImport}
          data-testid="import-button"
        >
          <Upload data-testid="upload-icon" size={16} />
          <span>Import</span>
        </button>

        {/* Add Team button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded btn-hover text-sm whitespace-nowrap"
          onClick={onAddTeam}
        >
          + Add Team
        </button>

        {/* Add Task button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded btn-hover text-sm whitespace-nowrap"
          onClick={onAddTask}
        >
          + Add Task
        </button>
      </div>
    </header>
  );
}
