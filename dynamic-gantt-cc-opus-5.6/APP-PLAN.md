# Dynamic Project Timeline: Architecture and Implementation Plan

This is the working document for building the application described in `SPEC.md`. It is self-contained: an implementer should not need to go back to the spec, though the spec wins if the two ever disagree on something not listed in section 2.

**Contents:** 1 Summary · 2 Decisions to confirm · 3 Tech stack · 4 Structure · 5 Architecture and data model · 6 Algorithms · 7 Features · 8 Visual design · 9 Testing and logging · 10 Conventions · 11 Implementation steps · 12 Requirement traceability

---

## 1. Summary

A static single-page React application that shows tasks as pills on a quarterly grid (Q1 2025 to Q4 2028), grouped into one swimlane per team. Users keep several named timelines and switch between them; tasks with the same name animate from their old position to their new one over 2 seconds. Data moves in and out as JSON files. There is no backend.

The design rests on four choices:

1. **Pure domain core.** Quarters, stacking, validation, state changes and JSON conversion are plain functions with no React or DOM access.
2. **Names are the identity.** The spec makes names unique, so there are no generated ids.
3. **All pills share one layer.** They are not nested inside their swimlane, so a task that changes team between timelines keeps its DOM element and can animate across lanes.
4. **CSS does the animation.** React only changes `left`, `top` and `width`. No animation library.

## 2. Decisions to confirm

The spec is silent or ambiguous on these points. Each has a default so work can proceed, and each is cheap to change.

| # | Question | Default in this plan | Cost to change |
|---|---|---|---|
| D1 | Should data survive a page refresh? The spec only mentions export and import. | **No.** State is in memory; users export to save. Refreshing loses unsaved work. | Small: load and save `localStorage` in `App.tsx` using the existing serializer |
| D2 | What do the "uncompleted" and "completed" colors apply to? | The whole pill: "completed" at 100%, "uncompleted" below that. The orange bar shows partial progress. | Small: one function and CSS |
| D3 | Does a new timeline start empty or as a copy of the current one? | **Empty**, and it becomes active. | Small: one reducer case |
| D4 | The spec gives the Import button a *download* icon, the same as Export. Typo? | Followed literally. | One line: `Download` to `Upload` |
| D5 | The Add Team dialog is not described. | Same pattern as the timeline dialog: Users icon, "Add New Team", "Team Name", "Save Team", "Cancel". | Small |
| D6 | What does the task dialog say when adding? | Plus icon, "Add Task" header and "Add Task" primary button. Editing uses the spec's wording. | Small |
| D7 | What does the app show on first load? | One empty timeline, "Main Timeline", no teams, and a hint to add a team or import a file. No sample data is loaded, because the spec has no way to delete teams or timelines. | Small |
| D8 | Must task names be unique across the whole project? | **Within a timeline only.** The spec's own example repeats names across timelines, and the animation depends on it. | Fixed by the spec |
| D9 | Are names compared case-sensitively? | Yes: exact match after trimming. | One function |

**Out of scope** because the spec does not ask for it: renaming or deleting teams and timelines, drag and drop, undo, configurable date range, multi-user editing, mobile layouts.

## 3. Tech stack

| Purpose | Package | Version | Why |
|---|---|---|---|
| UI | `react`, `react-dom` | 19.3.1 | Keyed reconciliation gives us stable DOM elements to animate |
| Icons | `lucide-react` | 1.96.0 | Has every icon needed; tree-shaken |
| Logging | `loglevel` | 1.9.2 | Tiny, leveled browser logger |
| Language | `typescript` | **6.0.3** | `typescript-eslint` 8.77.0 requires `<6.1.0`, so do not use 7.x yet |
| Build and dev server | `vite`, `@vitejs/plugin-react` | 8.4.6, 6.4.0 | Static output, CSS Modules built in |
| Unit and component tests | `vitest`, `@vitest/coverage-v8` | 5.1.2 | Shares the Vite config |
| DOM for tests | `jsdom` | **29.1.1** | 30.x and later need Node 22.22.2 or newer; this machine has 22.17.0 |
| Component test helpers | `@testing-library/react`, `/dom`, `/user-event`, `/jest-dom` | 16.3.3, 10.4.2, 14.6.15, 8.0.0 | Tests through visible behavior |
| End-to-end tests | `@playwright/test` | 1.66.1 | Real layout, animation, download and file selection |
| Lint | `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `globals` | 10.17.0, 10.0.1, 8.77.0, 7.1.1, 17.15.1 | |
| Format | `prettier` | 3.10.3 | |
| Types | `@types/react`, `@types/react-dom`, `@types/node` | 19.3.4, 19.3.0, 22.20.8 | |

These versions were installed together in a throwaway project on Node 22.17.0, where type-check, lint, Vitest and the production build all passed. npm prints `EBADENGINE` warnings for two transitive packages (`hookified`, `hashery`) that want Node 22.18; they did not affect any of those checks. Install with `--save-exact` and commit `package-lock.json`.

**Deliberately not used:** a state library (`useReducer` is enough), a router (one screen), a UI kit, Tailwind (CSS Modules cover it), an animation library, a date library (quarters are integers), and a schema library (the file format needs one small validator).

**Browser support:** current Chrome, Edge, Firefox and Safari. The newest features used are `<dialog>`, `color-mix()` and `@starting-style`. Without `@starting-style`, new tasks appear without a fade and everything else works.

### npm scripts

| Script | Command |
|---|---|
| `dev` | `vite` |
| `build` | `tsc --noEmit && vite build` |
| `preview` | `vite preview` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint .` |
| `format` / `format:check` | `prettier --write .` / `prettier --check .` |
| `test` / `test:watch` | `vitest run` / `vitest` |
| `test:coverage` | `vitest run --coverage` |
| `test:e2e` | `playwright test` |
| `check` | `npm run format:check && npm run lint && npm run test && npm run build` |

### Key configuration

- **`vite.config.ts`**: import `defineConfig` from `vitest/config`. Set `base: './'` so the build works from any subpath. Test block: `environment: 'jsdom'`, `setupFiles: ['./tests/setup.ts']`, `include: ['src/**/*.test.{ts,tsx}']`, and 90% line and branch coverage thresholds on `src/domain/**`.
- **`tsconfig.json`**: `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `target: ES2023`, `module: ESNext`, `moduleResolution: bundler`, `jsx: react-jsx`, `noEmit`, `skipLibCheck`, `types: ["vite/client", "node"]`. Include `src`, `tests`, `e2e` and the config files.
- **`eslint.config.js`**: flat config with the `js`, `typescript-eslint` and `reactHooks.configs.flat.recommended` presets, plus `no-console: error` so logging goes through the logger.
- **`playwright.config.ts`**: Chromium only; `webServer` runs `npm run build && npm run preview -- --port 4173 --strictPort`; `trace: 'retain-on-failure'`.
- **`.prettierignore`**: `dist`, `coverage`, `playwright-report`, `test-results`, `package-lock.json`, `SPEC.md`, `APP-PLAN.md`.

**Deployment:** copy `dist/` to any static host. It must be served over HTTP; opening `index.html` from disk does not work because browsers block module scripts on `file://`.

## 4. Project structure

```
├── index.html
├── package.json, package-lock.json, .nvmrc, .gitignore, .prettierrc, .prettierignore
├── vite.config.ts, tsconfig.json, eslint.config.js, playwright.config.ts
├── README.md
├── src/
│   ├── main.tsx                      Mounts <App/>, imports global CSS
│   ├── App.tsx / App.module.css      Owns state and which dialog is open
│   ├── domain/                       Pure TypeScript: no React, no DOM
│   │   ├── types.ts
│   │   ├── quarters.ts
│   │   ├── validation.ts             Name, task and progress rules
│   │   ├── stacking.ts               Row assignment within one lane
│   │   ├── layout.ts                 Pixel and percent geometry for all lanes
│   │   ├── projectReducer.ts
│   │   └── projectFile.ts            Export format, parsing and vetting
│   ├── components/                   Each .tsx has a matching .module.css
│   │   ├── AppHeader.tsx
│   │   ├── TimelineGrid.tsx          Scroll container; composes the next three
│   │   ├── QuarterHeader.tsx
│   │   ├── Swimlane.tsx
│   │   ├── TaskPill.tsx
│   │   ├── Modal.tsx                 <dialog> wrapper
│   │   ├── FormField.tsx             Label, control and error message
│   │   ├── TaskModal.tsx
│   │   ├── NameModal.tsx             Used for both new timeline and new team
│   │   ├── ImportErrorModal.tsx
│   │   └── Button.tsx
│   ├── hooks/useSwitchAnimation.ts
│   ├── lib/
│   │   ├── logger.ts
│   │   └── download.ts               Triggers a browser file download
│   └── styles/
│       ├── tokens.css                Colors, spacing, sizes
│       └── global.css                Reset and base typography
├── tests/
│   ├── setup.ts                      jest-dom matchers and <dialog> polyfill
│   └── fixtures/example-project.json The JSON example from SPEC.md
└── e2e/
    ├── layout.spec.ts
    ├── editing.spec.ts
    ├── animation.spec.ts
    └── import-export.spec.ts
```

Unit and component tests sit beside their source, for example `src/domain/stacking.test.ts`. Dependencies point one way: `components` to `domain`. `domain` imports nothing outside itself.

## 5. Architecture and data model

### 5.1 Types (`src/domain/types.ts`)

```ts
export type ColorTheme = 'blue' | 'indigo';
/** 0 = Q1 2025 ... 15 = Q4 2028 */
export type QuarterIndex = number;

export interface Task {
  name: string;
  team: string;
  startQuarter: QuarterIndex;
  endQuarter: QuarterIndex; // inclusive
  progress: number;         // integer 0-100
  color: ColorTheme;
}
export interface Timeline { name: string; tasks: Task[] }
export interface Project {
  teams: string[];          // display order; shared by all timelines
  timelines: Timeline[];    // always at least one
  activeTimeline: string;   // always the name of an existing timeline
}
```

A team's or timeline's "associated tasks" are derived by filtering, never stored twice.

**Invariants**, true of every `Project`:

1. Team names are unique, timeline names are unique, and task names are unique within a timeline.
2. No name is empty or has leading or trailing whitespace.
3. `progress` is an integer from 0 to 100.
4. `0 <= startQuarter <= endQuarter <= 15`.
5. Every `task.team` is in `teams`, and `activeTimeline` is in `timelines`.

Data enters in two places, forms and import. Both use the rules in `validation.ts`, so the reducer can trust its input and does not re-check it.

### 5.2 State changes (`src/domain/projectReducer.ts`)

```ts
export type ProjectAction =
  | { type: 'timelineSelected'; name: string }
  | { type: 'timelineAdded'; name: string }                          // empty, becomes active
  | { type: 'teamAdded'; name: string }
  | { type: 'taskSaved'; originalName: string | null; task: Task }   // null = insert
  | { type: 'taskDeleted'; name: string }
  | { type: 'projectReplaced'; project: Project };
```

Task actions affect only the active timeline. `taskSaved` replaces the task named `originalName` in place, which handles renames, or appends when it is `null`. The file also exports `createInitialProject()`.

### 5.3 Components and data flow

```
App   useReducer(project) + useState(openDialog) + useSwitchAnimation()
├── AppHeader          timelines, active name, callbacks
├── TimelineGrid       teams, tasks, isSwitching, onTaskClick
│   ├── QuarterHeader
│   ├── Swimlane x teams
│   └── task layer: TaskPill x tasks
└── one of TaskModal | NameModal | ImportErrorModal | nothing
```

```ts
type OpenDialog =
  | { kind: 'none' }
  | { kind: 'addTask' }
  | { kind: 'editTask'; taskName: string }
  | { kind: 'addTimeline' }
  | { kind: 'addTeam' }
  | { kind: 'importError'; errors: string[] };
```

Data goes down as props and changes come up as callbacks. The tree is shallow, so no React Context is needed. Dialogs mount when opened, so their form state always starts fresh.

## 6. Algorithms

### 6.1 Quarters (`src/domain/quarters.ts`)

```ts
export const FIRST_YEAR = 2025;
export const QUARTER_COUNT = 16;
export const QUARTER_LABELS: readonly string[] = Array.from(
  { length: QUARTER_COUNT },
  (_, i) => `Q${(i % 4) + 1} ${FIRST_YEAR + Math.floor(i / 4)}`,
);
export const formatQuarter = (i: QuarterIndex): string => QUARTER_LABELS[i] ?? '';
export const parseQuarter = (label: string): QuarterIndex | null => {
  const i = QUARTER_LABELS.indexOf(label);
  return i === -1 ? null : i;
};
```

Parsing is an exact lookup, so malformed and out-of-range quarters are rejected by the same check.

### 6.2 Stacking (`src/domain/stacking.ts`)

Greedy interval partitioning. Sort by start, then place each task in the first row that is free.

```ts
export function assignRows(tasks: readonly Task[]) {
  const sorted = [...tasks].sort(
    (a, b) =>
      a.startQuarter - b.startQuarter ||
      b.endQuarter - a.endQuarter ||       // longer first
      (a.name < b.name ? -1 : 1),          // deterministic
  );
  const rowEnds: number[] = [];            // last occupied quarter in each row
  const rowByName = new Map<string, number>();
  for (const task of sorted) {
    let row = rowEnds.findIndex((end) => end < task.startQuarter);
    if (row === -1) row = rowEnds.length;
    rowEnds[row] = task.endQuarter;
    rowByName.set(task.name, row);
  }
  return { rowByName, rowCount: rowEnds.length };
}
```

- **No wasted rows.** A new row opens only when every existing row is busy in the task's start quarter. The row count therefore equals the largest number of tasks active in any one quarter, which is the minimum possible. The prototype confirmed this, and the absence of overlaps, on 2,000 random lanes.
- **Inclusive ends.** Q1-Q3 and Q3-Q4 overlap in Q3, so they stack. Q1-Q2 and Q3-Q4 share a row.
- **Cost.** O(n log n + n x rows), trivial at this scale. It is recalculated during render, so stacking is always current after an add, edit or delete.

### 6.3 Layout (`src/domain/layout.ts`)

Constants, in px: `ROW_HEIGHT = 44`, `PILL_HEIGHT = 36`, `LANE_PADDING = 8`.

```ts
interface LaneLayout { team: string; taskCount: number; top: number; height: number }
interface PillLayout { task: Task; top: number; leftPercent: number; widthPercent: number }
export function computeLayout(teams: readonly string[], tasks: readonly Task[]):
  { lanes: LaneLayout[]; pills: PillLayout[]; totalHeight: number };
```

Walk the teams in order with a running `laneTop`. For each team:

- `height = max(1, rowCount) * ROW_HEIGHT + 2 * LANE_PADDING`
- pill `top = laneTop + LANE_PADDING + row * ROW_HEIGHT + (ROW_HEIGHT - PILL_HEIGHT) / 2`
- pill `leftPercent = start / 16 * 100` and `widthPercent = (end - start + 1) / 16 * 100`

Percentages let columns stretch with the window without measuring the DOM. **Return `pills` sorted by name**; section 6.4 explains why this is required.

### 6.4 Timeline switch animation

Files: `src/hooks/useSwitchAnimation.ts`, `TimelineGrid.tsx`, `TimelineGrid.module.css`.

1. Every pill is an absolutely positioned child of one task layer that covers all lanes, with `key={task.name}`. A task present in both timelines keeps its DOM element even if its team changes.
2. Selecting a timeline dispatches `timelineSelected` and calls `beginSwitch()` in the same event handler. React commits the new positions and the `switching` class together, so the browser transitions between old and new positions.
3. `useSwitchAnimation` returns `{ isSwitching, beginSwitch }`. `beginSwitch` sets the flag, clears any earlier timer, and unsets the flag after 2,100 ms. The timer is cleared on unmount.

```css
.switching .pill {
  transition: left 2s ease-in-out, width 2s ease-in-out, top 2s ease-in-out, opacity 2s ease-in-out;
}
.switching .lane { transition: height 2s ease-in-out; }
@starting-style { .switching .pill { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .switching .pill, .switching .lane { transition-duration: 0s; }
}
```

CSS Modules scope class names per file, so `TimelineGrid.module.css` owns the positioned wrappers (`.pill`, `.lane`) and `TaskPill.module.css` styles only what is inside.

Behavior: shared tasks move and resize, new tasks fade in, and tasks missing from the new timeline disappear at once. Lanes resize with the same duration and easing, so pills stay inside them. Edits outside a switch apply immediately.

> **Do not remove the sort by name.** If shared tasks change relative order between renders, React moves their DOM nodes, which cancels the transition, and those pills jump. The prototype reproduced this: with sorting all shared tasks animated, without it one jumped. Cover it with a test. The tradeoff is that Tab visits pills in name order rather than visual order.

### 6.5 Validation (`src/domain/validation.ts`)

```ts
normalizeName(raw: string): string                      // trim
validateName(name: string, taken: readonly string[]): string | null   // error message or null
parseProgress(raw: string): number | null               // /^\d{1,3}$/ and <= 100
interface TaskDraft { name: string; team: string; startQuarter: number; endQuarter: number; progress: string; color: ColorTheme }
type TaskErrors = Partial<Record<keyof TaskDraft, string>>;
validateTaskDraft(draft: TaskDraft, otherTaskNames: readonly string[], teams: readonly string[]):
  { ok: true; task: Task } | { ok: false; errors: TaskErrors }
```

When editing, `otherTaskNames` excludes the task being edited, so saving without renaming works. The progress regex rejects `1.5`, `-1`, `1e2` and an empty value.

| Problem | Message |
|---|---|
| Empty name | `Name is required.` |
| Duplicate name | `"X" already exists.` |
| Bad progress | `Enter a whole number from 0 to 100.` |
| Reversed range | `End quarter must not be before start quarter.` |

### 6.6 File format and import vetting (`src/domain/projectFile.ts`)

The file uses different words from the app, and only this module knows it:

| File | App |
|---|---|
| `scenarios` | `timelines` |
| `activeScenario` | `activeTimeline` |
| `swimlanes` | `teams` |
| `tasks[].swimlane` | `task.team` |
| `"Q1 2025"` | `0` |
| `exportDate` | not stored; written on export as an ISO timestamp |

```ts
serializeProject(project: Project, now: Date): string    // JSON, 2-space indent
parseProjectFile(text: string): { ok: true; project: Project } | { ok: false; errors: string[] }
```

`parseProjectFile` collects every error instead of stopping at the first, in this order:

1. `JSON.parse` fails: return the single error `The file is not valid JSON.`
2. The root is an object, `scenarios` is a non-empty array, `swimlanes` is an array, and `activeScenario` is a string.
3. Each swimlane is a string, non-empty, has no outer whitespace, and is unique.
4. Each scenario has a valid, unique name and a `tasks` array.
5. Each task has a valid name unique in its scenario; a `swimlane` listed in `swimlanes`; valid start and end quarters in order; an integer `progress` from 0 to 100 as a JSON number; and a `color` of `blue` or `indigo`.
6. `activeScenario` names an existing scenario.

`exportDate` is optional but must be a parseable date string if present. Unknown properties are ignored. Names with outer whitespace are **rejected**, not trimmed, because trimming could silently create duplicates. Errors include a path, such as `scenarios[0].tasks[2].progress: must be a whole number from 0 to 100.`

## 7. Features

### 7.1 Header: `AppHeader.tsx`

Black `<header>`, flex row, `space-between`, wraps on narrow windows.

- **Left:** blue `Calendar` icon; bold `<h1>` "Dynamic Project Timeline - Quarterly View"; `<select aria-label="Timeline">`; "+" button with `aria-label="New timeline"`.
- **Right:** `Export` (`Download` icon), `Import` (`Download` icon, see D4), `+ Add Team`, `+ Add Task`.
- With no teams, Add Task is disabled and its `title` says "Add a team first", because every task needs a team.

### 7.2 Quarterly timeline: `TimelineGrid.tsx`, `QuarterHeader.tsx`

- `TimelineGrid` is the scroll container. Its content is `200px` plus 16 equal columns of at least `96px`, so it fills wide screens and scrolls on narrow ones.
- The top row is sticky vertically and holds "Teams" with a `Users` icon, then 16 cells with the quarter in bold above the year in smaller gray text.
- The Teams column is sticky horizontally.
- Year separators are 1px gray lines at the left edge of columns 0, 4, 8 and 12, running through the header and every lane.
- Stacking order: pills 1, team labels 2, header row 3, "Teams" corner 4. `Swimlane` must not create its own stacking context, or pills will cover the sticky labels.

### 7.3 Swimlanes: `Swimlane.tsx`

One row per team in `teams` order. The label shows the team name, then the number of that team's tasks **in the active timeline** in gray parentheses, for example "Pet Fish (2)". Empty lanes keep one row of height. Long names truncate with the full name in `title`. With no teams, the grid shows "Add a team or import a file to get started."

### 7.4 Task pills: `TaskPill.tsx`

- A `<button>`, so keyboard access comes free. Height 36px and `border-radius: 9999px` give semicircular ends.
- Contents are the name on the left, truncated with an ellipsis, and `NN%` on the right, never truncated.
- Fill comes from `data-color` and `data-complete` attributes. The outline is `color-mix(in srgb, var(--fill) 80%, black)`.
- The orange bar is 3px high near the bottom edge, in a track inset 18px on both sides. The inset matters: at full width, the rounded ends would hide most of the bar at low percentages.
- `title` and `aria-label` give the full detail, for example "Onboarding Flow, Q1 2025 to Q3 2025, 90% complete".

### 7.5 Dialog base: `Modal.tsx`

Wraps native `<dialog>` with `showModal()`, which provides the backdrop, focus containment and Escape. Two details to get right:

- In the mount effect, call `showModal()` only if `!dialog.open`, and call `close()` in the cleanup. React StrictMode runs effects twice in development.
- Handle Escape with `onCancel` (`preventDefault()`, then `onClose()`). Do not use the `close` event, because StrictMode's cleanup would trigger it.

jsdom 29 does not implement `showModal`, so `tests/setup.ts` adds small `showModal` and `close` versions that toggle `open`.

### 7.6 Task dialog: `TaskModal.tsx`

| Element | Edit | Add |
|---|---|---|
| Header, left-justified | `SquarePen` icon, "Edit Task" | `Plus` icon, "Add Task" |
| Task Name | current | empty |
| Team | current | first team |
| Start Quarter, End Quarter | current | Q1 2025 for both |
| Progress (%) | current | 0 |
| Color Theme (Blue, Indigo) | current | Blue |
| Blue button | "Update Task" | "Add Task" |
| Red button, `Trash2` icon, "Delete" | deletes and closes | closes without adding |
| White "Cancel" button | closes without saving | same |

Submitting runs `validateTaskDraft`. If it fails, errors show under their fields and the dialog stays open. Progress uses `type="number" min="0" max="100" step="1"`, and the form has `noValidate` so our messages appear instead of the browser's. Delete acts at once; the spec asks for no confirmation.

### 7.7 New timeline and new team: `NameModal.tsx`

One component taking `icon`, `title`, `label`, `saveLabel`, `takenNames`, `onSave` and `onClose`.

- **Timeline:** `Clock`, "Add New Timeline", "Timeline Name", "Save Timeline", "Cancel".
- **Team:** `Users`, "Add New Team", "Team Name", "Save Team", "Cancel".

### 7.8 Export: `App.tsx`, `lib/download.ts`

`serializeProject`, then a `Blob`, an object URL, and a click on a temporary `<a download>`; revoke the URL afterward. The filename is `project-timelines-YYYY-MM-DD.json`. This works in every browser, unlike `showSaveFilePicker`, which is Chromium-only. Whether a save dialog appears depends on the user's browser settings.

### 7.9 Import: `AppHeader.tsx`, `App.tsx`, `ImportErrorModal.tsx`

The button clicks a hidden `<input type="file" accept=".json,application/json">`. After reading `file.text()`, reset the input's value so the same file can be chosen again.

- **Valid:** dispatch `projectReplaced`, which replaces everything. No confirmation and no animation.
- **Invalid or unreadable:** show `ImportErrorModal` with the first 10 errors and a count of the rest. Existing data is untouched.

## 8. Visual design

Look: black header, white canvas, light gray rules, and color reserved for tasks and primary actions. System font stack.

```css
:root {
  --blue: #3b82f6;    --blue-done: #1e40af;
  --indigo: #6366f1;  --indigo-done: #3730a3;
  --orange: #f97316;
  --header-bg: #000;  --surface: #fff;  --surface-muted: #f9fafb;
  --line: #e5e7eb;    --line-year: #d1d5db;
  --text: #111827;    --text-muted: #6b7280;
  --danger: #dc2626;
  --radius: 6px;
  --team-col: 200px;  --quarter-min: 96px;
}
```

- `Button` variants: `primary` (blue), `danger` (red), `secondary` (white with gray border) and `ghost` (for the black header). All have hover, disabled and `:focus-visible` states.
- Pill text is white at 13px, weight 600. White on the specified `#3b82f6` has a contrast of about 3.7:1, below the 4.5:1 accessibility guideline for small text. The color is the spec's, so keep the weight at 600.
- The row and pill sizes in `layout.ts` are the source of truth. Pass them to elements as inline styles instead of repeating them in CSS.

## 9. Testing and logging

### Testing

| Level | Covers | Tool |
|---|---|---|
| Unit | Everything in `domain/`; at least 90% line and branch coverage | Vitest |
| Component | Dialog fields, defaults, errors and callbacks; header; labels and counts | Vitest, Testing Library |
| End-to-end | Real geometry, sticky column, animation, download, file selection | Playwright, Chromium |

- Query by role and label, not by class name. Pills may carry `data-testid="task-pill"` for geometry checks.
- Test stacking with a property test: a small seeded generator makes about 500 random lanes, and each must have no overlaps and exactly the minimum row count.
- jsdom has no layout engine. Do not assert positions or animation there.
- Animation tests read `document.getAnimations()` immediately after the switch and check targets and durations. No sleeping for 2 seconds.

### Logging (`src/lib/logger.ts`)

```ts
import log from 'loglevel';
log.setLevel(import.meta.env.DEV ? 'debug' : 'warn', false);
export { log };
```

| Level | Use |
|---|---|
| `debug` | Each dispatched action type (log in an `App.tsx` wrapper, not in the pure reducer) |
| `info` | Successful import or export, with counts |
| `warn` | Import rejected, with errors |
| `error` | Unexpected exceptions, such as a failed file read |

Logs stay in the browser console.

## 10. Conventions

- **Files:** components `PascalCase.tsx` with a matching `.module.css`; hooks `useThing.ts`; other modules `camelCase.ts`; tests `<name>.test.ts(x)`; end-to-end tests `<area>.spec.ts`.
- **Code:** types `PascalCase` without an `I` prefix; functions and variables `camelCase`; fixed constants `UPPER_SNAKE_CASE`; booleans `isX` or `hasX`.
- **Callbacks:** props are `onX`, local handlers `handleX`. Reducer actions are past-tense events (`taskSaved`).
- **CSS:** `camelCase` class names. No hex colors outside `tokens.css`.
- **Vocabulary:** say *timeline*, *team* and *task*. *Scenario* and *swimlane* as data terms appear only in `projectFile.ts`; the `Swimlane` component is the visual row.
- **TypeScript:** named exports only. No `any`, and no non-null `!` except the root element lookup. Use discriminated unions for results and dialogs. Domain functions never mutate their inputs.
- **React:** function components. Derive values during render instead of storing them. Use effects only for the dialog API and timers.
- **Comments:** explain why, not what.
- **Formatting:** Prettier with `singleQuote: true` and `printWidth: 100`.

## 11. Implementation steps

**Definition of done for every step:** `npm run check` passes (format, lint, tests, type-check, build), the step's own tests exist and pass, and its validation has been carried out. From step 5 on, `npm run test:e2e` must pass too. Do not start a dependent step until then. If a test problem resists repeated attempts, stop and ask the user.

**Order:** 1, then 2. Steps 3 and 4 are independent and can run in parallel. Then 5 and 6. Steps 7 and 8 both edit `App.tsx`, so run them in sequence. Then 9 and 10.

### Step 1: Scaffold and toolchain
**Build:** the config files from section 3, all npm scripts, `.nvmrc` (`22`), `index.html`, `main.tsx`, a placeholder `App.tsx` rendering the title, `tokens.css`, `global.css`, `logger.ts`, `tests/setup.ts` with the dialog polyfill, and `tests/fixtures/example-project.json` copied from the spec. Set the coverage threshold here, but `test:coverage` is first required in step 4. The directory is not a git repository yet; ask the user before running `git init`.
**Test:** one component test (title renders) and one Playwright test (page loads with no console errors). Run `npx playwright install chromium` if the browser is missing.
**Validate:**
- [ ] `npm run check` and `npm run test:e2e` pass
- [ ] `npm run dev` shows the title
- [ ] A temporary `console.log` in `src` makes lint fail; remove it

### Step 2: Types, quarters and validation
**Build:** `types.ts`, `quarters.ts`, `validation.ts`.
**Test:**
- [ ] There are 16 labels, from "Q1 2025" to "Q4 2028", and every index round-trips
- [ ] `parseQuarter` returns null for `"Q5 2025"`, `"Q1 2024"`, `"Q1 2029"`, `"q1 2025"` and `""`
- [ ] Names: trimmed, empty rejected, whitespace-only rejected, duplicate rejected
- [ ] Editing a task without renaming it is allowed
- [ ] Progress accepts `0` and `100`; rejects `-1`, `101`, `1.5`, `1e2`, `abc` and empty
- [ ] A reversed quarter range is rejected; start equal to end is accepted

**Validate:** `src/domain` imports nothing from React, the DOM or other folders.

### Step 3: Stacking and layout
**Build:** `stacking.ts`, `layout.ts`.
**Test:**
- [ ] No tasks gives 0 rows; Q1-Q2 and Q3-Q4 share a row; Q1-Q3 and Q3-Q4 stack
- [ ] The property test from section 9 passes
- [ ] Input order does not change the result, and the input is not mutated
- [ ] Fixture, Main Timeline: Pet Fish has 2 rows (height 104), Infrastructure has 1 (height 60, top 104)
- [ ] `pills` is sorted by name; an empty team still gets one row of height

**Validate:** work one lane out by hand and compare.

### Step 4: Reducer and file format
**Build:** `projectReducer.ts`, `projectFile.ts`.
**Test:**
- [ ] Each action does what section 5.2 says; rename keeps position; other timelines are unaffected; previous state is not mutated
- [ ] The fixture parses, and parse, serialize, parse gives an equal project
- [ ] Serialized output has exactly the spec's property names
- [ ] Table-driven rejection tests cover every rule in section 6.6, each checking the error path
- [ ] A file with several problems reports all of them

**Validate:** `npm run test:coverage` meets the 90% threshold on `src/domain`.

### Step 5: Static grid
**Build:** `TimelineGrid`, `QuarterHeader`, `Swimlane`, `TaskPill` and their CSS. `App` uses the reducer. To see data before import exists, temporarily start `App` from the fixture.
**Test:**
- [ ] Component: 16 quarter cells, labels with counts, pill name and percent, empty state
- [ ] End-to-end (`layout.spec.ts`): each pill's left and right edges match its start and end columns within 2px
- [ ] No two pills overlap
- [ ] After scrolling fully right, the Teams column is still visible and pills pass beneath it
- [ ] The orange bar's width is `progress`% of its track within 1px

**Validate:** take a screenshot at 1440px and 1024px wide and check it against sections 7.2 to 7.4: separators, semicircular ends, outline, colors, bar.

### Step 6: Header, timeline selection and animation
**Build:** `Button`, `AppHeader`, `useSwitchAnimation`, the transition CSS.
**Test:**
- [ ] Component: all controls present, dropdown lists the timelines, Add Task disabled with no teams
- [ ] End-to-end (`animation.spec.ts`): switching runs 2,000 ms animations on shared tasks whose position changed
- [ ] A shared task's DOM element is the same object before and after, including one that changes team
- [ ] With three or more shared tasks whose visual order changes, every moved task animates
- [ ] A task only in the new timeline fades in; one missing from it is gone
- [ ] Switching again mid-animation ends in the correct final positions
- [ ] With reduced motion emulated, no animation runs

**Validate:** watch several switches by eye. Motion is smooth and pills stay in their lanes.

### Step 7: Dialogs and editing
**Build:** `Modal`, `FormField`, `NameModal`, `TaskModal`, wired into `App`.
**Test:**
- [ ] Component: every label, button, option list, default and prefilled value in sections 7.6 and 7.7
- [ ] Each validation message appears under its field and blocks saving
- [ ] Cancel and Escape change nothing; Delete while adding closes without adding
- [ ] End-to-end (`editing.spec.ts`): add a team, add two overlapping tasks (they stack), move one so they do not overlap (they share a row), rename, delete (the count updates)
- [ ] A new timeline becomes active and has no tasks; the teams remain
- [ ] A name entered as `"  X  "` is stored as `X`

**Validate:** complete the add-task flow with the keyboard only. Focus stays in the dialog and returns to a sensible place afterward.

### Step 8: Export and import
**Build:** `download.ts`, `ImportErrorModal`, the hidden file input and handlers. Replace the temporary fixture start with `createInitialProject()`, and make the earlier end-to-end tests load the fixture through import.
**Test:** (`import-export.spec.ts`)
- [ ] The exported file parses, has the expected name and contains every timeline
- [ ] Export then import restores the same screen
- [ ] A valid import replaces everything and selects `activeScenario`
- [ ] Invalid JSON and an invalid project each show errors and leave existing data unchanged
- [ ] The same file can be imported twice in a row

**Validate:** import the spec's exact example by hand and compare the screen with it.

### Step 9: Polish
**Build:** visual consistency, focus styles, long names, narrow windows, logging per section 9, `README.md` (setup, scripts, deployment, file format, and that data is not saved between sessions).
**Test:**
- [ ] End-to-end: a 100-character task name in a one-quarter task truncates and its percentage stays visible
- [ ] 200 tasks in one timeline render and switch without console errors

**Validate:** view at 1024, 1440 and 1920px wide. Check Firefox and Safari by hand, including the animation and a file round trip.

### Step 10: Acceptance
**Build:** nothing new; fixes only.
**Test:** from a clean checkout, run `npm ci`, `npm run check`, `npm run test:coverage` and `npm run test:e2e`.
**Validate:**
- [ ] Every row in section 12 has been checked in the running app
- [ ] `dist/` works when served from a subpath
- [ ] The browser's network panel shows only requests for the app's own static files

## 12. Requirement traceability

| Requirement | Section | Step |
|---|---|---|
| Browser-only SPA, no backend | 1, 3 | 1, 10 |
| Task, timeline and team data | 5.1 | 2 |
| Unique team, task and timeline names | 6.5, 6.6 | 2, 4, 7 |
| Progress is an integer from 0 to 100 | 6.5, 6.6 | 2, 4, 7 |
| No leading or trailing whitespace | 6.5, 6.6 | 2, 4, 7 |
| Header layout, dropdown and buttons | 7.1 | 6 |
| Quarterly columns, fixed Teams column, year separators | 7.2 | 5 |
| Swimlanes with item counts | 7.3 | 5 |
| Compact stacking, refreshed on add and edit | 6.2, 6.3 | 3, 7 |
| Pill shape, outline, name, percentage and orange bar | 7.4 | 5 |
| Color schemes | 7.4, 8 | 5 |
| 2-second CSS animation, matched by task name | 6.4 | 6 |
| Task dialog: add, edit, delete, cancel | 7.5, 7.6 | 7 |
| New timeline dialog | 7.7 | 7 |
| Add team | 7.7 | 7 |
| Export everything to JSON | 6.6, 7.8 | 4, 8 |
| Import with vetting, error display and full overwrite | 6.6, 7.9 | 4, 8 |
