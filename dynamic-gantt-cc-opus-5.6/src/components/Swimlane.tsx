import styles from './Swimlane.module.css';

interface SwimlaneProps {
  team: string;
  taskCount: number;
}

export function Swimlane({ team, taskCount }: SwimlaneProps) {
  return (
    <div className={styles.lane} data-testid="swimlane">
      <div className={styles.label}>
        <span className={styles.name} title={team}>
          {team}
        </span>{' '}
        <span className={styles.count}>({taskCount})</span>
      </div>
      <div className={styles.track} />
    </div>
  );
}
