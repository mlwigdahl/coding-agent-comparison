import { Calendar, Download, Plus } from 'lucide-react';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import styles from './AppHeader.module.css';
import { Button } from './Button';

interface AppHeaderProps {
  timelineNames: readonly string[];
  activeTimeline: string;
  canAddTask: boolean;
  onTimelineSelect: (name: string) => void;
  onAddTimeline: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onAddTeam: () => void;
  onAddTask: () => void;
}

export function AppHeader(props: AppHeaderProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) props.onImport(file);
    // Otherwise choosing the same file again would not fire a change event.
    event.target.value = '';
  }

  return (
    <header className={styles.header}>
      <div className={styles.group}>
        <Calendar className={styles.logo} aria-hidden />
        <h1 className={styles.title}>Dynamic Project Timeline - Quarterly View</h1>
        <select
          className={styles.select}
          aria-label="Timeline"
          value={props.activeTimeline}
          onChange={(event) => props.onTimelineSelect(event.target.value)}
        >
          {props.timelineNames.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <Button
          variant="ghost"
          aria-label="New timeline"
          title="New timeline"
          onClick={props.onAddTimeline}
        >
          <Plus aria-hidden />
        </Button>
      </div>
      <div className={styles.group}>
        <Button variant="ghost" onClick={props.onExport}>
          <Download aria-hidden /> Export
        </Button>
        <Button variant="ghost" onClick={() => fileInput.current?.click()}>
          <Download aria-hidden /> Import
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Import file"
          hidden
          onChange={handleFileChange}
        />
        <Button variant="ghost" onClick={props.onAddTeam}>
          <Plus aria-hidden /> Add Team
        </Button>
        <Button
          variant="primary"
          disabled={!props.canAddTask}
          title={props.canAddTask ? undefined : 'Add a team first'}
          onClick={props.onAddTask}
        >
          <Plus aria-hidden /> Add Task
        </Button>
      </div>
    </header>
  );
}
