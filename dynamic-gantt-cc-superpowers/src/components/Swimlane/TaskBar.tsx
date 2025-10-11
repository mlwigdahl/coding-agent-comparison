import { TaskWithLayout } from '@/types';
import { COLORS, QUARTER_WIDTH, TASK_HEIGHT, ROW_GAP } from '@/constants';

interface TaskBarProps {
  task: TaskWithLayout;
  onTaskClick: (task: TaskWithLayout) => void;
}

export function TaskBar({ task, onTaskClick }: TaskBarProps) {
  // Calculate dimensions
  const width = (task.endIndex - task.startIndex + 1) * QUARTER_WIDTH;
  const left = task.startIndex * QUARTER_WIDTH;
  const top = task.row * (TASK_HEIGHT + ROW_GAP) + ROW_GAP;

  // Determine color based on progress (>= 50% = completed)
  const colorScheme = task.progress >= 50 ? 'completed' : 'uncompleted';
  const fillColor = COLORS[task.color][colorScheme];

  // Calculate darker stroke color (darken by ~20%)
  const strokeColor = darkenColor(fillColor, 0.2);

  // Progress bar width
  const progressWidth = (task.progress / 100) * width;

  // Border radius for semicircular ends (half of height)
  const borderRadius = TASK_HEIGHT / 2;

  return (
    <div
      data-testid="taskbar-container"
      className="absolute cursor-pointer taskbar-hover task-transition"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${TASK_HEIGHT}px`,
        willChange: 'transform, opacity',
      }}
      onClick={() => onTaskClick(task)}
    >
      {/* SVG Layer: Task bar with progress indicator */}
      <svg
        width={width}
        height={TASK_HEIGHT}
        className="absolute top-0 left-0"
        style={{ pointerEvents: 'none' }}
      >
        {/* Main task rectangle with semicircular ends */}
        <rect
          data-testid="task-main-rect"
          x="0"
          y="0"
          width={width}
          height={TASK_HEIGHT}
          rx={borderRadius}
          ry={borderRadius}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />

        {/* Progress bar at bottom */}
        <rect
          data-testid="progress-bar"
          x="0"
          y={TASK_HEIGHT - 4}
          width={progressWidth}
          height="4"
          rx="2"
          ry="2"
          fill={COLORS.orange}
        />
      </svg>

      {/* DOM Layer: Text content (NEVER scaled) */}
      <div
        data-testid="taskbar-text"
        className="absolute top-0 left-0 w-full h-full flex items-center justify-between px-3 text-white text-sm font-medium"
        style={{
          pointerEvents: 'none',
          fontSize: '14px', // Fixed font size - NEVER animate this
        }}
      >
        {/* Task name - left justified */}
        <span className="truncate flex-1 mr-2">{task.name}</span>

        {/* Progress percentage - right justified */}
        <span className="flex-shrink-0">{task.progress}%</span>
      </div>
    </div>
  );
}

/**
 * Darkens a hex color by a given factor
 * @param hex - Hex color string (e.g., "#3b82f6")
 * @param factor - Factor to darken (0-1, where 0.2 = 20% darker)
 * @returns Darkened hex color
 */
function darkenColor(hex: string, factor: number): string {
  // Remove # if present
  hex = hex.replace('#', '');

  // Parse RGB values
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Darken
  const newR = Math.max(0, Math.floor(r * (1 - factor)));
  const newG = Math.max(0, Math.floor(g * (1 - factor)));
  const newB = Math.max(0, Math.floor(b * (1 - factor)));

  // Convert back to hex
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}
