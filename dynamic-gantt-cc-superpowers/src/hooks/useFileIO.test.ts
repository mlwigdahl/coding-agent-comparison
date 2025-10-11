import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFileIO } from './useFileIO';
import { AppState } from '@/types';
import * as importExportService from '@/services/importExport';

// Mock the importExport service
vi.mock('@/services/importExport');

describe('useFileIO', () => {
  const mockState: AppState = {
    teams: [{ name: 'Team A' }],
    timelines: [
      {
        id: 'timeline-1',
        name: 'Timeline 1',
        tasks: [
          {
            id: 'task-1',
            name: 'Task 1',
            team: 'Team A',
            startQuarter: 'Q1 2025',
            endQuarter: 'Q2 2025',
            progress: 50,
            color: 'blue',
          },
        ],
      },
    ],
    activeTimelineId: 'timeline-1',
  };

  beforeEach(() => {
    // Setup default mock implementations
    vi.mocked(importExportService.exportToLegacyJSON).mockReturnValue({
      scenarios: [{
        name: 'Timeline 1',
        tasks: [{
          name: 'Task 1',
          swimlane: 'Team A',
          startQuarter: 'Q1 2025',
          endQuarter: 'Q2 2025',
          progress: 50,
          color: 'blue',
        }],
      }],
      activeScenario: 'Timeline 1',
      swimlanes: ['Team A'],
      exportDate: '2025-10-11T00:00:00.000Z',
    });

    vi.mocked(importExportService.validateImportData).mockReturnValue([]);
    vi.mocked(importExportService.importFromLegacyJSON).mockReturnValue({
      teams: [{ name: 'Team A' }],
      timelines: [{
        id: 'timeline-0',
        name: 'Timeline 1',
        tasks: [],
      }],
      activeTimelineId: 'timeline-0',
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('handleExport', () => {
    it('should call exportToLegacyJSON with app state', () => {
      const { result } = renderHook(() => useFileIO(mockState, vi.fn()));

      // Mock DOM APIs that would be called by handleExport
      const mockAnchor = {
        href: '',
        download: '',
        click: vi.fn(),
      };
      const mockCreateObjectURL = vi.fn(() => 'blob:mock-url');
      const mockRevokeObjectURL = vi.fn();

      const originalCreateElement = document.createElement.bind(document);
      document.createElement = vi.fn((tag) => {
        if (tag === 'a') return mockAnchor as any;
        return originalCreateElement(tag);
      }) as any;

      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      URL.createObjectURL = mockCreateObjectURL;
      URL.revokeObjectURL = mockRevokeObjectURL;

      try {
        act(() => {
          result.current.handleExport();
        });

        // Verify exportToLegacyJSON was called with the state
        expect(importExportService.exportToLegacyJSON).toHaveBeenCalledWith(mockState);

        // Verify a blob was created
        expect(mockCreateObjectURL).toHaveBeenCalledWith(expect.any(Blob));

        // Verify an anchor element was clicked
        expect(mockAnchor.click).toHaveBeenCalled();

        // Verify download attribute was set with correct pattern
        expect(mockAnchor.download).toMatch(/^gantt-timeline-\d{4}-\d{2}-\d{2}\.json$/);

        // Verify cleanup
        expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
      } finally {
        // Restore
        document.createElement = originalCreateElement as any;
        URL.createObjectURL = originalCreateObjectURL;
        URL.revokeObjectURL = originalRevokeObjectURL;
      }
    });

    it('should handle export errors gracefully', () => {
      vi.mocked(importExportService.exportToLegacyJSON).mockImplementation(() => {
        throw new Error('Export error');
      });

      const { result } = renderHook(() => useFileIO(mockState, vi.fn()));

      act(() => {
        result.current.handleExport();
      });

      // Should set error state
      expect(result.current.error).toContain('Export failed');
      expect(result.current.error).toContain('Export error');
    });
  });

  describe('handleImport', () => {
    it('should create file input and open file picker', () => {
      const { result } = renderHook(() => useFileIO(mockState, vi.fn()));

      const mockInput = {
        type: '',
        accept: '',
        addEventListener: vi.fn(),
        click: vi.fn(),
      };

      const originalCreateElement = document.createElement.bind(document);
      document.createElement = vi.fn((tag) => {
        if (tag === 'input') return mockInput as any;
        return originalCreateElement(tag);
      }) as any;

      try {
        act(() => {
          result.current.handleImport();
        });

        expect(mockInput.type).toBe('file');
        expect(mockInput.accept).toBe('.json');
        expect(mockInput.click).toHaveBeenCalled();
        expect(mockInput.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));
      } finally {
        document.createElement = originalCreateElement as any;
      }
    });

    it('should validate and import valid JSON file', async () => {
      const mockOnImport = vi.fn();
      const validJSON = {
        scenarios: [{ name: 'Test', tasks: [] }],
        swimlanes: ['Team A'],
        activeScenario: 'Test',
        exportDate: '2025-10-11',
      };

      const importedState: AppState = {
        teams: [{ name: 'Team A' }],
        timelines: [{
          id: 'timeline-0',
          name: 'Test',
          tasks: [],
        }],
        activeTimelineId: 'timeline-0',
      };

      vi.mocked(importExportService.validateImportData).mockReturnValue([]);
      vi.mocked(importExportService.importFromLegacyJSON).mockReturnValue(importedState);

      const { result } = renderHook(() => useFileIO(mockState, mockOnImport));

      let changeCallback: ((event: any) => void) | undefined;
      let loadCallback: (() => void) | undefined;

      const mockInput = {
        type: '',
        accept: '',
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'change') changeCallback = cb;
        }),
        click: vi.fn(),
        remove: vi.fn(),
      };

      const mockFileReader = {
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'load') loadCallback = cb;
        }),
        readAsText: vi.fn(),
        result: JSON.stringify(validJSON),
      };

      const originalCreateElement = document.createElement.bind(document);
      const originalFileReader = global.FileReader;

      document.createElement = vi.fn((tag) => {
        if (tag === 'input') return mockInput as any;
        return originalCreateElement(tag);
      }) as any;
      global.FileReader = vi.fn(() => mockFileReader) as any;

      try {
        act(() => {
          result.current.handleImport();
        });

        // Simulate file selection
        const mockFile = new File([JSON.stringify(validJSON)], 'test.json', {
          type: 'application/json',
        });

        await act(async () => {
          if (changeCallback) {
            changeCallback({ target: { files: [mockFile] } });
          }

          // Simulate FileReader load
          if (loadCallback) {
            loadCallback();
          }
        });

        // Verify validation was called
        expect(importExportService.validateImportData).toHaveBeenCalledWith(validJSON);

        // Verify import was called
        expect(importExportService.importFromLegacyJSON).toHaveBeenCalledWith(validJSON);

        // Verify onImport was called with converted data
        expect(mockOnImport).toHaveBeenCalledWith(importedState);

        // Error should be cleared
        expect(result.current.error).toBeNull();
      } finally {
        document.createElement = originalCreateElement as any;
        global.FileReader = originalFileReader;
      }
    });

    it('should reject invalid JSON with error message', async () => {
      const mockOnImport = vi.fn();
      const invalidJSON = {
        invalid: true,
      };

      vi.mocked(importExportService.validateImportData).mockReturnValue([
        'Missing required field: scenarios',
        'Missing required field: swimlanes',
      ]);

      const { result } = renderHook(() => useFileIO(mockState, mockOnImport));

      let changeCallback: ((event: any) => void) | undefined;
      let loadCallback: (() => void) | undefined;

      const mockInput = {
        type: '',
        accept: '',
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'change') changeCallback = cb;
        }),
        click: vi.fn(),
        remove: vi.fn(),
      };

      const mockFileReader = {
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'load') loadCallback = cb;
        }),
        readAsText: vi.fn(),
        result: JSON.stringify(invalidJSON),
      };

      const originalCreateElement = document.createElement.bind(document);
      const originalFileReader = global.FileReader;

      document.createElement = vi.fn((tag) => {
        if (tag === 'input') return mockInput as any;
        return originalCreateElement(tag);
      }) as any;
      global.FileReader = vi.fn(() => mockFileReader) as any;

      try {
        act(() => {
          result.current.handleImport();
        });

        const mockFile = new File([JSON.stringify(invalidJSON)], 'test.json');

        await act(async () => {
          if (changeCallback) {
            changeCallback({ target: { files: [mockFile] } });
          }

          if (loadCallback) {
            loadCallback();
          }
        });

        // Should not call onImport
        expect(mockOnImport).not.toHaveBeenCalled();

        // Should have error
        expect(result.current.error).toBeTruthy();
        expect(result.current.error).toContain('Invalid file format');
        expect(result.current.error).toContain('Missing required field: scenarios');
      } finally {
        document.createElement = originalCreateElement as any;
        global.FileReader = originalFileReader;
      }
    });

    it('should handle JSON parse errors', async () => {
      const mockOnImport = vi.fn();

      const { result } = renderHook(() => useFileIO(mockState, mockOnImport));

      let changeCallback: ((event: any) => void) | undefined;
      let loadCallback: (() => void) | undefined;

      const mockInput = {
        type: '',
        accept: '',
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'change') changeCallback = cb;
        }),
        click: vi.fn(),
        remove: vi.fn(),
      };

      const mockFileReader = {
        addEventListener: vi.fn((event: string, cb: any) => {
          if (event === 'load') loadCallback = cb;
        }),
        readAsText: vi.fn(),
        result: 'invalid json {{{',
      };

      const originalCreateElement = document.createElement.bind(document);
      const originalFileReader = global.FileReader;

      document.createElement = vi.fn((tag) => {
        if (tag === 'input') return mockInput as any;
        return originalCreateElement(tag);
      }) as any;
      global.FileReader = vi.fn(() => mockFileReader) as any;

      try {
        act(() => {
          result.current.handleImport();
        });

        const mockFile = new File(['invalid json {{{'], 'test.json');

        await act(async () => {
          if (changeCallback) {
            changeCallback({ target: { files: [mockFile] } });
          }

          if (loadCallback) {
            loadCallback();
          }
        });

        expect(mockOnImport).not.toHaveBeenCalled();
        expect(result.current.error).toContain('Failed to parse JSON');
      } finally {
        document.createElement = originalCreateElement as any;
        global.FileReader = originalFileReader;
      }
    });

    it('should clear error when new import is started', () => {
      const { result } = renderHook(() => useFileIO(mockState, vi.fn()));

      const mockInput = {
        type: '',
        accept: '',
        addEventListener: vi.fn(),
        click: vi.fn(),
      };

      const originalCreateElement = document.createElement.bind(document);
      document.createElement = vi.fn((tag) => {
        if (tag === 'input') return mockInput as any;
        return originalCreateElement(tag);
      }) as any;

      try {
        // Trigger an error first
        vi.mocked(importExportService.exportToLegacyJSON).mockImplementation(() => {
          throw new Error('Test error');
        });

        act(() => {
          result.current.handleExport();
        });

        expect(result.current.error).toBeTruthy();

        // Start a new import - should clear error
        act(() => {
          result.current.handleImport();
        });

        expect(result.current.error).toBeNull();
      } finally {
        document.createElement = originalCreateElement as any;
      }
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      vi.mocked(importExportService.exportToLegacyJSON).mockImplementation(() => {
        throw new Error('Test error');
      });

      const { result } = renderHook(() => useFileIO(mockState, vi.fn()));

      // Trigger error
      act(() => {
        result.current.handleExport();
      });

      expect(result.current.error).toBeTruthy();

      // Clear error
      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });
});
