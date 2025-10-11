import { useState } from 'react';
import { AppState } from '@/types';
import {
  exportToLegacyJSON,
  importFromLegacyJSON,
  validateImportData,
} from '@/services/importExport';

export interface UseFileIOResult {
  handleExport: () => void;
  handleImport: () => void;
  error: string | null;
  clearError: () => void;
}

/**
 * Custom hook for file import/export functionality
 *
 * @param state - Current application state
 * @param onImport - Callback function to handle imported data
 * @returns Object with handleExport, handleImport, error state, and clearError functions
 */
export function useFileIO(
  state: AppState,
  onImport: (data: AppState) => void
): UseFileIOResult {
  const [error, setError] = useState<string | null>(null);

  /**
   * Exports the current application state as a JSON file
   * Generates a filename with the current date and triggers browser download
   */
  const handleExport = () => {
    try {
      // Convert app state to legacy JSON format
      const jsonData = exportToLegacyJSON(state);

      // Create a blob with the JSON data
      const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
        type: 'application/json',
      });

      // Create a download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Generate filename with current date
      const date = new Date().toISOString().split('T')[0];
      link.download = `gantt-timeline-${date}.json`;

      // Trigger download
      link.click();

      // Cleanup
      URL.revokeObjectURL(url);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export data';
      setError(`Export failed: ${errorMessage}`);
    }
  };

  /**
   * Opens a file picker to import JSON data
   * Validates the file before importing and shows user-friendly error messages
   */
  const handleImport = () => {
    // Clear any previous errors
    setError(null);

    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    // Handle file selection
    input.addEventListener('change', (event) => {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (!file) {
        return;
      }

      // Read the file
      const reader = new FileReader();

      reader.addEventListener('load', () => {
        try {
          // Parse JSON
          const jsonText = reader.result as string;
          const jsonData = JSON.parse(jsonText);

          // Validate the imported data
          const validationErrors = validateImportData(jsonData);

          if (validationErrors.length > 0) {
            // Show validation errors to user
            setError(
              `Invalid file format:\n${validationErrors.join('\n')}`
            );
            return;
          }

          // Convert from legacy JSON to app state
          const importedState = importFromLegacyJSON(jsonData);

          // Call the import callback
          onImport(importedState);

          // Clear any errors
          setError(null);
        } catch (err) {
          // Handle parsing errors
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          setError(`Failed to parse JSON file: ${errorMessage}`);
        }
      });

      reader.addEventListener('error', () => {
        setError('Failed to read file');
      });

      // Start reading the file
      reader.readAsText(file);

      // Cleanup
      input.remove();
    });

    // Open file picker
    input.click();
  };

  /**
   * Clears any error messages
   */
  const clearError = () => {
    setError(null);
  };

  return {
    handleExport,
    handleImport,
    error,
    clearError,
  };
}
