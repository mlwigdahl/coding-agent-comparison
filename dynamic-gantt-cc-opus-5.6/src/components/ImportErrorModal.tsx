import { TriangleAlert } from 'lucide-react';
import { Button } from './Button';
import styles from './ImportErrorModal.module.css';
import { Modal } from './Modal';

const MAX_SHOWN = 10;

interface ImportErrorModalProps {
  errors: readonly string[];
  onClose: () => void;
}

export function ImportErrorModal({ errors, onClose }: ImportErrorModalProps) {
  const hiddenCount = errors.length - MAX_SHOWN;
  return (
    <Modal icon={<TriangleAlert />} title="Import Failed" onClose={onClose}>
      <p>The file has problems, so nothing was imported. Your existing data is unchanged.</p>
      <ul className={styles.list}>
        {errors.slice(0, MAX_SHOWN).map((error) => (
          <li key={error}>{error}</li>
        ))}
        {hiddenCount > 0 && <li>…and {hiddenCount} more</li>}
      </ul>
      <Button variant="primary" onClick={onClose}>
        Close
      </Button>
    </Modal>
  );
}
