# Architecture Documentation

This document provides a detailed technical overview of the Dynamic Project Timeline application architecture, design decisions, and implementation details.

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Component Hierarchy](#component-hierarchy)
3. [State Management](#state-management)
4. [Data Models](#data-models)
5. [Rendering Architecture](#rendering-architecture)
6. [Animation System](#animation-system)
7. [Task Stacking Algorithm](#task-stacking-algorithm)
8. [Validation System](#validation-system)
9. [Import/Export System](#import-export-system)
10. [Testing Strategy](#testing-strategy)
11. [Key Design Decisions](#key-design-decisions)
12. [Performance Considerations](#performance-considerations)

---

## High-Level Architecture

The application follows a modern React architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────────┐
│                          Browser                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                     React App                              │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐  │  │
│  │  │   Header    │  │   Timeline   │  │     Modals      │  │  │
│  │  │ Component   │  │  Components  │  │   (Task/Team)   │  │  │
│  │  └─────────────┘  └──────────────┘  └─────────────────┘  │  │
│  │         │                 │                   │            │  │
│  │         └─────────────────┼───────────────────┘            │  │
│  │                           │                                │  │
│  │                  ┌────────▼─────────┐                      │  │
│  │                  │  App Context     │                      │  │
│  │                  │  (Global State)  │                      │  │
│  │                  └────────┬─────────┘                      │  │
│  │                           │                                │  │
│  │         ┌─────────────────┼─────────────────┐              │  │
│  │         │                 │                 │              │  │
│  │  ┌──────▼──────┐   ┌─────▼────┐   ┌───────▼──────┐       │  │
│  │  │  Services   │   │  Hooks   │   │   Utils      │       │  │
│  │  │ - Stacking  │   │ - FileIO │   │ - Quarters   │       │  │
│  │  │ - Validate  │   │ - Animate│   │              │       │  │
│  │  │ - Import/   │   │          │   │              │       │  │
│  │  │   Export    │   │          │   │              │       │  │
│  │  └─────────────┘   └──────────┘   └──────────────┘       │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Key Layers:**
- **Presentation Layer**: React components for UI rendering
- **State Management Layer**: Context API with useReducer for global state
- **Business Logic Layer**: Services and utilities for core functionality
- **Data Layer**: Type-safe data models and validation

---

## Component Hierarchy

```
App (AppProvider wrapper)
├── Header
│   ├── Logo + Title
│   ├── Timeline Selector (dropdown)
│   └── Action Buttons (Export, Import, Add Team, Add Task)
│
├── TimelineGrid
│   ├── TimelineHeader (Quarter columns with year separators)
│   └── Swimlanes (one per team)
│       └── TaskBars (positioned absolutely within swimlane)
│           ├── SVG Layer (rectangles, progress bars)
│           └── DOM Layer (text labels)
│
└── Modals (conditional rendering)
    ├── TaskModal (create/edit tasks)
    ├── TeamModal (create teams)
    └── TimelineModal (create/switch timelines)
```

**Component Responsibilities:**

- **App.tsx**: Root component, manages modal state, wraps with AppProvider
- **Header.tsx**: Navigation, actions, timeline switching
- **TimelineGrid.tsx**: CSS Grid layout for timeline structure
- **TimelineHeader.tsx**: Column headers with quarter labels
- **Swimlane.tsx**: Displays team name and contains task bars
- **TaskBar.tsx**: Dual-layer rendering of individual tasks
- **Modal Components**: Reusable modal wrapper with specific forms

---

## State Management

### Context + Reducer Pattern

The application uses React Context API with useReducer for centralized state management.

**Why Context + Reducer?**
- Predictable state updates through actions
- No external dependencies (no Redux needed for this scale)
- Easy to test in isolation
- Type-safe with TypeScript

**State Structure:**

```typescript
interface AppState {
  teams: Team[];              // Shared across all timelines
  timelines: Timeline[];      // Array of timeline scenarios
  activeTimelineId: string | null;  // Currently displayed timeline
}

interface Team {
  name: string;
}

interface Timeline {
  id: string;
  name: string;
  tasks: Task[];
}

interface Task {
  id: string;
  name: string;
  team: string;              // Reference to team name
  startQuarter: string;       // e.g., "Q1 2025"
  endQuarter: string;
  progress: number;           // 0-100
  color: 'blue' | 'indigo';
}
```

**Reducer Actions:**

```typescript
type Action =
  | { type: 'ADD_TEAM'; payload: string }
  | { type: 'DELETE_TEAM'; payload: string }
  | { type: 'ADD_TIMELINE'; payload: string }
  | { type: 'DELETE_TIMELINE'; payload: string }
  | { type: 'SET_ACTIVE_TIMELINE'; payload: string }
  | { type: 'ADD_TASK'; payload: Omit<Task, 'id'> }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'IMPORT_DATA'; payload: AppState }
  | { type: 'RESET' };
```

**Context Hook:**

```typescript
const { state, addTeam, addTask, setActiveTimeline, ... } = useAppContext();
```

Components consume state and actions through this hook, ensuring type safety and avoiding prop drilling.

---

## Data Models

### Core Types

**Task**: Represents a single project task
- Unique within team + timeline combination
- Progress tracked as percentage
- Quarter-based duration

**Timeline**: A scenario/version of the project plan
- Contains isolated task lists
- Shares team definitions
- Named for easy identification

**Team**: Organizational unit
- Shared across all timelines
- Used for swimlane grouping
- Referenced by tasks

**TaskWithLayout**: Extended Task with positioning
- Includes `row`, `startIndex`, `endIndex`
- Used by stacking algorithm
- Enables absolute positioning

### Legacy JSON Format

For backward compatibility with previous versions:

```typescript
interface LegacyJSON {
  scenarios: Array<{
    name: string;
    tasks: Array<{
      name: string;
      swimlane: string;      // Maps to 'team'
      startQuarter: string;
      endQuarter: string;
      progress: number;
      color: ColorTheme;
    }>;
  }>;
  activeScenario: string;
  swimlanes: string[];       // Maps to 'teams'
  exportDate: string;
}
```

---

## Rendering Architecture

### Dual-Layer Rendering

**Problem**: Animating task bars with text causes jank when text is scaled.

**Solution**: Separate SVG and DOM layers

```
┌─────────────────────────────────────┐
│         Swimlane Container          │
│  ┌───────────────────────────────┐  │
│  │      SVG Layer (z-index: 0)   │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │  Task Rectangle         │  │  │
│  │  │  ┌───────────────────┐  │  │  │
│  │  │  │ Progress Bar      │  │  │  │
│  │  │  └───────────────────┘  │  │  │
│  │  └─────────────────────────┘  │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │     DOM Layer (z-index: 1)    │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │  Task Name + Progress%  │  │  │
│  │  │  (fixed font size)      │  │  │
│  │  └─────────────────────────┘  │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**Benefits:**
- Text remains crisp during animations
- No subpixel rendering issues
- GPU-accelerated SVG shapes
- Independent animation control

**Implementation:**

```tsx
// SVG layer
<svg className="absolute inset-0">
  <rect x={x} y={y} width={width} height={height} fill={color} />
  <rect x={x} y={y} width={progressWidth} height={height} fill={progressColor} />
</svg>

// DOM layer
<div className="absolute" style={{ left: x, top: y, width, height }}>
  <span className="text-sm font-medium">{taskName} - {progress}%</span>
</div>
```

### CSS Grid Layout

Timeline uses CSS Grid for predictable column alignment:

```css
.timeline-grid {
  display: grid;
  grid-template-columns: 200px repeat(16, 80px); /* Team column + 16 quarters */
  gap: 0;
}
```

**Quarter Column Width**: 80px (constant defined in `src/constants`)
**Task Height**: 40px
**Row Gap**: 8px

---

## Animation System

### Timeline Switching Animation

When switching timelines, tasks smoothly animate in/out based on identity.

**Task Identity**: Tasks are identified by name (not ID) for cross-timeline matching.

**Animation States:**
- **Entering**: New tasks fade in (opacity 0 → 1, 2s)
- **Exiting**: Removed tasks fade out (opacity 1 → 0, 2s)
- **Persisting**: Existing tasks animate position (transform, 2s)

**Implementation:**

```typescript
// hooks/useTaskAnimation.ts
export function useTaskAnimation(currentTasks: Task[], previousTasks: Task[]) {
  const entering = currentTasks.filter(t => !previousTasks.some(p => p.name === t.name));
  const exiting = previousTasks.filter(p => !currentTasks.some(t => t.name === p.name));
  const persisting = currentTasks.filter(t => previousTasks.some(p => p.name === t.name));

  return { entering, exiting, persisting };
}
```

**CSS Classes:**
```css
.task-entering { animation: fadeIn 2s; }
.task-exiting { animation: fadeOut 2s; }
.task-persisting { transition: transform 2s ease-out; }
```

**Key Principle**: Only animate `transform` and `opacity` (GPU properties), never `width`, `height`, or `font-size`.

---

## Task Stacking Algorithm

### Compact Bin-Packing

**Goal**: Minimize swimlane height by stacking tasks compactly.

**Algorithm**: First-fit bin packing

```typescript
export function calculateTaskLayout(tasks: Task[]): TaskWithLayout[] {
  // 1. Sort tasks by start quarter, then by duration (longer first)
  const sorted = tasks.sort((a, b) => {
    if (a.startIndex !== b.startIndex) return a.startIndex - b.startIndex;
    return (b.endIndex - b.startIndex) - (a.endIndex - a.startIndex);
  });

  // 2. Track rows with their last occupied quarter
  const rows: Row[] = [];

  // 3. For each task, find first row where it fits
  for (const task of sorted) {
    let placed = false;

    for (let i = 0; i < rows.length; i++) {
      if (task.startIndex > rows[i].endIndex) {
        // Task fits in this row
        task.row = i;
        rows[i].endIndex = task.endIndex;
        placed = true;
        break;
      }
    }

    // 4. If no existing row works, create new row
    if (!placed) {
      task.row = rows.length;
      rows.push({ endIndex: task.endIndex });
    }
  }

  return sorted;
}
```

**Complexity**: O(n * r) where n = tasks, r = rows (typically r << n)

**Result**: Minimal number of rows for non-overlapping tasks.

---

## Validation System

### Multi-Level Validation

**1. Task Validation:**
- Name required and unique within team/timeline
- Team must exist
- Start/end quarters valid and in range
- Progress between 0-100
- End quarter >= start quarter

**2. Team Validation:**
- Name required and unique
- Cannot delete team with tasks

**3. Timeline Validation:**
- Name required and unique

**4. Import Validation:**
- All required fields present
- Data types correct
- Swimlane references valid
- Quarter strings valid
- Progress values in range

**Error Handling:**
```typescript
const errors = validateTask(task, timeline, teams);
if (errors.length > 0) {
  // Display errors to user
  setValidationErrors(errors);
  return;
}
```

Validation runs before state mutations, ensuring data integrity.

---

## Import/Export System

### File I/O with Browser APIs

**Export Flow:**
```typescript
const json = exportToLegacyJSON(state);
const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
// Trigger download
```

**Import Flow:**
```typescript
const file = await readFileAsText(inputFile);
const json = JSON.parse(file);
const errors = validateImportData(json);
if (errors.length > 0) {
  // Show validation errors
  return;
}
const newState = importFromLegacyJSON(json);
importData(newState);
```

**Validation Before Import**: Prevents corrupt data from entering the application.

---

## Testing Strategy

### 1. Unit Tests (Vitest)

**Services & Utilities:**
- `quarters.test.ts`: Quarter conversion functions
- `stacking.test.ts`: Task layout algorithm
- `validation.test.ts`: All validation rules
- `importExport.test.ts`: Data transformation

**Coverage Target**: 90%+ for services and utils

### 2. Component Tests (React Testing Library)

**Components:**
- Render tests (correct DOM structure)
- User interaction tests (button clicks, form submissions)
- Props variation tests
- State update verification

**Example:**
```typescript
it('should add team when form is submitted', async () => {
  const mockAddTeam = vi.fn();
  render(<TeamModal onSave={mockAddTeam} />);

  await userEvent.type(screen.getByLabelText('Team Name'), 'Engineering');
  await userEvent.click(screen.getByText('Save'));

  expect(mockAddTeam).toHaveBeenCalledWith('Engineering');
});
```

### 3. Integration Tests

**Workflows:**
- Create team → Create task → View on timeline
- Switch timelines → Verify correct tasks displayed
- Export → Import → Verify data integrity
- Edit task → Verify updates reflected

**Location**: `src/integration/workflows.test.tsx`

### 4. End-to-End Tests (Playwright)

**Critical Paths:**
- `e2e/basic-workflow.spec.ts`: Happy path user journey
- `e2e/animations.spec.ts`: Animation smoothness
- `e2e/import-export.spec.ts`: File operations

**Browser**: Chromium (for consistency)

**Run Frequency**:
- Unit/Component: Every commit (watch mode during dev)
- Integration: Pre-commit
- E2E: Pre-push, CI/CD

---

## Key Design Decisions

### 1. Context + Reducer vs Redux

**Decision**: Use Context API with useReducer

**Rationale**:
- Application state is simple enough (no complex async flows)
- No need for time-travel debugging
- Reduces bundle size
- Built-in React solution

### 2. Dual-Layer Rendering

**Decision**: Separate SVG and DOM layers for task bars

**Rationale**:
- Prevents text scaling jank during animations
- Maintains crisp text rendering
- Better animation performance
- Clear separation of concerns

### 3. Task Identity by Name

**Decision**: Match tasks across timelines by name, not ID

**Rationale**:
- IDs are timeline-specific (regenerated on import)
- Names are semantically meaningful
- Enables cross-timeline animations
- User expectations align with name-based identity

### 4. Compact Bin-Packing

**Decision**: Use first-fit algorithm for task stacking

**Rationale**:
- Minimizes wasted vertical space
- Simple to implement and understand
- O(n * r) complexity acceptable for typical task counts
- Predictable results

### 5. Browser-Only (No Backend)

**Decision**: Pure client-side application with file-based persistence

**Rationale**:
- Simplifies deployment (static hosting)
- No server costs or maintenance
- User data stays local (privacy)
- Export/import provides data portability

### 6. TypeScript Strict Mode

**Decision**: Enable strict TypeScript checking

**Rationale**:
- Catches bugs at compile time
- Improves IDE experience
- Self-documenting code
- Easier refactoring

---

## Performance Considerations

### 1. Rendering Performance

**Optimizations:**
- Dual-layer rendering avoids text scaling
- CSS Grid for efficient layout
- GPU-accelerated animations (transform, opacity)
- React.memo for expensive components

**Measurements:**
- Timeline switching: < 50ms
- Animation frame rate: 60fps
- Initial render: < 100ms

### 2. State Updates

**Strategies:**
- Immutable state updates (reducer pattern)
- Minimal re-renders via context granularity
- No unnecessary deep clones

### 3. Bundle Size

**Current Build:**
- Main bundle: ~223 KB (68 KB gzipped)
- CSS: ~5 KB (1.6 KB gzipped)

**Optimization Techniques:**
- Tree-shaking via Vite
- Dynamic imports for modals (future improvement)
- Minimal dependencies

### 4. Memory Management

**Considerations:**
- No memory leaks from event listeners
- Proper cleanup in useEffect hooks
- Efficient data structures

---

## Future Improvements

### Short-Term
- Add drag-and-drop for task repositioning
- Implement undo/redo functionality
- Add keyboard shortcuts
- Support for custom quarter ranges

### Medium-Term
- Real-time collaboration (WebSocket backend)
- Task dependencies and critical path
- Resource allocation visualization
- Excel export/import

### Long-Term
- AI-powered timeline suggestions
- Mobile app (React Native)
- Integration with project management tools (Jira, Asana)
- Advanced analytics dashboard

---

## Conclusion

The Dynamic Project Timeline application demonstrates a well-architected React application with:
- Clear separation of concerns
- Performance-optimized rendering
- Comprehensive test coverage
- Type-safe implementation
- Scalable architecture

The dual-layer rendering approach and compact bin-packing algorithm are particular highlights, solving common challenges in timeline visualization applications.

For implementation details, see [docs/plans/2025-10-11-dynamic-gantt-chart.md](./plans/2025-10-11-dynamic-gantt-chart.md).
