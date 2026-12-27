import { Plus, SquarePen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { QUARTER_LABELS } from '../domain/quarters';
import type { ColorTheme, Task } from '../domain/types';
import { validateTaskDraft } from '../domain/validation';
import type { TaskDraft, TaskErrors } from '../domain/validation';
import { Button } from './Button';
import { FormField } from './FormField';
import { Modal } from './Modal';
import styles from './Modal.module.css';

interface TaskModalProps {
  /** The task to edit, or null to add one. */
  task: Task | null;
  teams: readonly string[];
  otherTaskNames: readonly string[];
  onSave: (task: Task) => void;
  onDelete: () => void;
  onClose: () => void;
}

const quarterOptions = QUARTER_LABELS.map((label, index) => (
  <option key={label} value={index}>
    {label}
  </option>
));

export function TaskModal(props: TaskModalProps) {
  const { task, teams, otherTaskNames, onSave, onDelete, onClose } = props;
  const isEditing = task !== null;
  const [errors, setErrors] = useState<TaskErrors>({});
  const [draft, setDraft] = useState<TaskDraft>(() =>
    task
      ? { ...task, progress: String(task.progress) }
      : {
          name: '',
          team: teams[0] ?? '',
          startQuarter: 0,
          endQuarter: 0,
          progress: '0',
          color: 'blue',
        },
  );
  const update = (changes: Partial<TaskDraft>) => setDraft((prev) => ({ ...prev, ...changes }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validateTaskDraft(draft, otherTaskNames, teams);
    if (result.ok) onSave(result.task);
    else setErrors(result.errors);
  }

  return (
    <Modal
      icon={isEditing ? <SquarePen /> : <Plus />}
      title={isEditing ? 'Edit Task' : 'Add Task'}
      onClose={onClose}
    >
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <FormField label="Task Name" error={errors.name}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="off"
              value={draft.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          )}
        </FormField>
        <FormField label="Team" error={errors.team}>
          {(control) => (
            <select
              {...control}
              value={draft.team}
              onChange={(event) => update({ team: event.target.value })}
            >
              {teams.map((team) => (
                <option key={team}>{team}</option>
              ))}
            </select>
          )}
        </FormField>
        <div className={styles.columns}>
          <FormField label="Start Quarter">
            {(control) => (
              <select
                {...control}
                value={draft.startQuarter}
                onChange={(event) => update({ startQuarter: Number(event.target.value) })}
              >
                {quarterOptions}
              </select>
            )}
          </FormField>
          <FormField label="End Quarter" error={errors.endQuarter}>
            {(control) => (
              <select
                {...control}
                value={draft.endQuarter}
                onChange={(event) => update({ endQuarter: Number(event.target.value) })}
              >
                {quarterOptions}
              </select>
            )}
          </FormField>
          <FormField label="Progress (%)" error={errors.progress}>
            {(control) => (
              <input
                {...control}
                type="number"
                min="0"
                max="100"
                step="1"
                value={draft.progress}
                onChange={(event) => update({ progress: event.target.value })}
              />
            )}
          </FormField>
          <FormField label="Color Theme">
            {(control) => (
              <select
                {...control}
                value={draft.color}
                onChange={(event) => update({ color: event.target.value as ColorTheme })}
              >
                <option value="blue">Blue</option>
                <option value="indigo">Indigo</option>
              </select>
            )}
          </FormField>
        </div>
        <div className={styles.actions}>
          <Button variant="primary" type="submit">
            {isEditing ? 'Update Task' : 'Add Task'}
          </Button>
          <Button variant="danger" onClick={onDelete}>
            <Trash2 aria-hidden /> Delete
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
