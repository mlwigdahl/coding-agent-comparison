import { computeLayout } from '../domain/layout';
import type { Task } from '../domain/types';
import { QuarterHeader } from './QuarterHeader';
import { Swimlane } from './Swimlane';
import { TaskPill } from './TaskPill';
import styles from './TimelineGrid.module.css';

interface TimelineGridProps {
  teams: readonly string[];
  tasks: readonly Task[];
  isSwitching: boolean;
  onTaskClick: (taskName: string) => void;
}

export function TimelineGrid({ teams, tasks, isSwitching, onTaskClick }: TimelineGridProps) {
  const { lanes, pills, totalHeight } = computeLayout(teams, tasks);

  return (
    <main className={styles.scroller} data-testid="grid">
      <div className={styles.content}>
        <QuarterHeader />
        <div className={isSwitching ? `${styles.body} ${styles.switching}` : styles.body}>
          {lanes.map((lane) => (
            <div key={lane.team} className={styles.lane} style={{ height: lane.height }}>
              <Swimlane team={lane.team} taskCount={lane.taskCount} />
            </div>
          ))}
          {/* One layer for all lanes, so a task that changes team keeps its element and animates. */}
          <div className={styles.taskLayer} style={{ height: totalHeight }}>
            {pills.map(({ task, top, leftPercent, widthPercent }) => (
              <div
                key={task.name}
                className={styles.pill}
                data-testid="task-pill"
                data-task={task.name}
                style={{ top, left: `${leftPercent}%`, width: `${widthPercent}%` }}
              >
                <TaskPill task={task} onClick={() => onTaskClick(task.name)} />
              </div>
            ))}
          </div>
        </div>
      </div>
      {teams.length === 0 && (
        <p className={styles.empty}>Add a team or import a file to get started.</p>
      )}
    </main>
  );
}
