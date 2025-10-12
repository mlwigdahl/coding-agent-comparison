import { Task } from '@/types';
import { calculateTaskLayout } from '@/services/stacking';
import { TASK_HEIGHT, ROW_GAP } from '@/constants';
import { TaskBar } from './TaskBar';

interface SwimlaneProps {
  teamName: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function Swimlane({ teamName, tasks, onTaskClick }: SwimlaneProps) {
  // Calculate task layout using the stacking service
  const tasksWithLayout = calculateTaskLayout(tasks);

  // Calculate the maximum row number to determine height
  const maxRow = tasksWithLayout.reduce((max, task) => Math.max(max, task.row), -1);

  // Calculate height: (maxRow + 1) * (TASK_HEIGHT + ROW_GAP) + ROW_GAP
  // If no tasks, use minimum height of TASK_HEIGHT + ROW_GAP
  const swimlaneHeight = maxRow >= 0
    ? (maxRow + 1) * (TASK_HEIGHT + ROW_GAP) + ROW_GAP
    : TASK_HEIGHT + ROW_GAP;

  return (
    <div className="swimlane flex border-b border-gray-700">
      {/* Left column: Team name and task count */}
      <div className="w-[150px] flex-shrink-0 p-4 border-r border-gray-700 bg-gray-800 sticky left-0 z-10">
        <div className="font-medium text-gray-100">
          {teamName}{' '}
          <span className="text-gray-400 font-normal">({tasks.length})</span>
        </div>
      </div>

      {/* Task area */}
      <div
        className="flex-1 relative bg-gray-850"
        style={{ minHeight: `${swimlaneHeight}px` }}
        data-testid="swimlane-container"
      >
        {tasksWithLayout.map((task) => (
          <TaskBar
            key={task.name}
            task={task}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>
    </div>
  );
}
