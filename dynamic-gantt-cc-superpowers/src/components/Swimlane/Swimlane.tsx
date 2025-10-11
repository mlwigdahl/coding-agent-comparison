import { Task, TaskWithLayout } from '@/types';
import { calculateTaskLayout } from '@/services/stacking';
import { TASK_HEIGHT, ROW_GAP } from '@/constants';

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
    <div className="swimlane flex border-b border-gray-200">
      {/* Left column: Team name and task count */}
      <div className="w-48 flex-shrink-0 p-4 border-r border-gray-200 bg-white sticky left-0 z-10">
        <div className="font-medium text-gray-900">
          {teamName}{' '}
          <span className="text-gray-500 font-normal">({tasks.length})</span>
        </div>
      </div>

      {/* Task area */}
      <div
        className="flex-1 relative bg-gray-50"
        style={{ minHeight: `${swimlaneHeight}px` }}
        data-testid="swimlane-container"
      >
        {tasksWithLayout.map((task) => (
          <TaskPlaceholder
            key={task.id}
            task={task}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>
    </div>
  );
}

interface TaskPlaceholderProps {
  task: TaskWithLayout;
  onTaskClick: (task: Task) => void;
}

// Placeholder component for TaskBar (to be implemented in Task 12)
function TaskPlaceholder({ task, onTaskClick }: TaskPlaceholderProps) {
  // Position calculation: row * (TASK_HEIGHT + ROW_GAP) + TASK_HEIGHT
  const top = task.row * (TASK_HEIGHT + ROW_GAP) + TASK_HEIGHT;

  return (
    <div
      data-testid="task-placeholder"
      className="absolute cursor-pointer border border-gray-400 bg-blue-500 text-white rounded px-2 py-1"
      style={{
        top: `${top}px`,
        left: `${task.startIndex * 80}px`, // QUARTER_WIDTH = 80
        width: `${(task.endIndex - task.startIndex + 1) * 80}px`,
        height: `${TASK_HEIGHT}px`,
      }}
      onClick={() => onTaskClick(task)}
    >
      <div className="text-xs truncate">{task.name}</div>
    </div>
  );
}
