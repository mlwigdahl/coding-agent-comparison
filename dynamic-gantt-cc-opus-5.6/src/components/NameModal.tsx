import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { normalizeName, validateName } from '../domain/validation';
import { Button } from './Button';
import { FormField } from './FormField';
import { Modal } from './Modal';
import styles from './Modal.module.css';

interface NameModalProps {
  icon: ReactNode;
  title: string;
  label: string;
  saveLabel: string;
  takenNames: readonly string[];
  onSave: (name: string) => void;
  onClose: () => void;
}

export function NameModal(props: NameModalProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const name = normalizeName(value);
    const problem = validateName(name, props.takenNames);
    setError(problem);
    if (problem === null) props.onSave(name);
  }

  return (
    <Modal icon={props.icon} title={props.title} onClose={props.onClose}>
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <FormField label={props.label} error={error ?? undefined}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="off"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          )}
        </FormField>
        <div className={styles.actions}>
          <Button variant="primary" type="submit">
            {props.saveLabel}
          </Button>
          <Button variant="secondary" onClick={props.onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
