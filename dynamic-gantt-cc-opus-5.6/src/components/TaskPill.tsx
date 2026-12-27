import { PILL_HEIGHT } from '../domain/layout';
import { formatQuarter } from '../domain/quarters';
import type { Task } from '../domain/types';
import styles from './TaskPill.module.css';

interface TaskPillProps {
  task: Task;
  onClick: () => void;
}

export function TaskPill({ task, onClick }: TaskPillProps) {
  const range = `${formatQuarter(task.startQuarter)} to ${formatQuarter(task.endQuarter)}`;
  const description = `${task.name}, ${range}, ${task.progress}% complete`;

  return (
    <button
      type="button"
      className={styles.pill}
      style={{ height: PILL_HEIGHT }}
      data-color={task.color}
      data-complete={task.progress === 100}
      title={description}
      aria-label={description}
      onClick={onClick}
    >
      <span className={styles.name}>{task.name}</span>
      <span className={styles.percent}>{task.progress}%</span>
      <span className={styles.track}>
        <span
          className={styles.bar}
          data-testid="progress-bar"
          style={{ width: `${task.progress}%` }}
        />
      </span>
    </button>
  );
}
