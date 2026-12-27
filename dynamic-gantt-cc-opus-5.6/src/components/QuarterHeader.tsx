import { Users } from 'lucide-react';
import { QUARTER_LABELS } from '../domain/quarters';
import styles from './QuarterHeader.module.css';

export function QuarterHeader() {
  return (
    <div className={styles.row}>
      <div className={styles.corner}>
        <Users size={18} aria-hidden /> Teams
      </div>
      <div className={styles.quarters}>
        {QUARTER_LABELS.map((label) => {
          const [quarter, year] = label.split(' ');
          return (
            <div key={label} className={styles.cell} data-testid="quarter-cell">
              <span className={styles.quarter}>{quarter}</span>{' '}
              <span className={styles.year}>{year}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
