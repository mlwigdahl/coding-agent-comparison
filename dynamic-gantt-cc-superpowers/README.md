# Dynamic Project Timeline

A browser-based React application for dynamic project timeline tracking with multiple timeline scenarios, task management, and smooth animations. Built with a focus on performance and user experience.

## Features

- **Multiple Timeline Scenarios**: Create and switch between different timeline views
- **Team-Based Swimlanes**: Organize tasks by teams with automatic stacking
- **Quarterly Planning**: Plan tasks across quarters from Q1 2025 to Q4 2028
- **Visual Progress Tracking**: See task progress with color-coded bars
- **Import/Export**: Save and load timeline data in JSON format
- **Smooth Animations**: Seamless transitions when switching between timelines
- **Responsive Design**: Clean, professional interface built with Tailwind CSS

## Tech Stack

- **React 18** - Modern React with hooks and strict mode
- **TypeScript** - Full type safety throughout the application
- **Vite** - Lightning-fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework for styling
- **Vitest** - Fast unit testing with React Testing Library
- **Playwright** - End-to-end testing for critical user workflows
- **lucide-react** - Beautiful, consistent icons

## Architecture Overview

The application uses a carefully designed architecture for maintainability and performance:

- **State Management**: Context API with useReducer for predictable state updates
- **Dual-Layer Rendering**: SVG layer for bars + DOM layer for text to avoid animation jank
- **Compact Bin-Packing**: Smart algorithm to minimize swimlane height by stacking tasks efficiently
- **Test-Driven Development**: Comprehensive test coverage with unit, integration, and E2E tests

For detailed architecture documentation, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd dynamic-gantt-cc-superpowers
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server with hot module replacement:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

Preview the production build locally:

```bash
npm run preview
```

## Testing

The project has comprehensive test coverage at multiple levels:

### Unit Tests

Run all unit and integration tests:

```bash
npm test
```

Run tests in watch mode during development:

```bash
npm test -- --watch
```

Run tests with coverage report:

```bash
npm run test:coverage
```

### End-to-End Tests

Run Playwright E2E tests (Chromium):

```bash
npx playwright test --project=chromium
```

Run all E2E tests with UI:

```bash
npx playwright test --ui
```

View the latest test report:

```bash
npx playwright show-report
```

## Project Structure

```
dynamic-gantt-cc-superpowers/
├── src/
│   ├── components/       # React components
│   │   ├── Header/       # Top navigation bar
│   │   ├── Modals/       # Task, Team, and Timeline modals
│   │   ├── Swimlane/     # Team swimlanes with task bars
│   │   └── Timeline/     # Timeline grid and headers
│   ├── context/          # React Context for global state
│   ├── hooks/            # Custom React hooks
│   ├── services/         # Business logic (stacking, validation, import/export)
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utility functions (quarter conversions)
│   ├── constants/        # Application constants
│   ├── test/             # Test setup and utilities
│   ├── integration/      # Integration tests
│   ├── App.tsx           # Main application component
│   └── main.tsx          # Application entry point
├── e2e/                  # Playwright E2E tests
├── docs/                 # Documentation
│   ├── plans/            # Implementation plans
│   └── ARCHITECTURE.md   # Detailed architecture documentation
├── public/               # Static assets
└── dist/                 # Production build output
```

## Usage

### Creating a Timeline

1. Click "Add Team" to create swimlanes
2. Add teams for your organization (e.g., "Engineering", "Design", "Marketing")
3. Click "Add Task" to create tasks
4. Fill in task details:
   - Name (unique within team)
   - Team assignment
   - Start and end quarters
   - Progress percentage (0-100)
   - Color theme (blue or indigo)
5. View tasks automatically positioned on the timeline

### Managing Multiple Timelines

1. Use the timeline dropdown in the header to switch between scenarios
2. Click "Add Timeline" to create new scenario
3. Each timeline maintains its own set of tasks
4. Teams are shared across all timelines

### Importing and Exporting Data

**Export:**
1. Click the "Export" button in the header
2. Save the JSON file to your local system

**Import:**
1. Click the "Import" button in the header
2. Select a previously exported JSON file
3. The application validates the data before importing

## Development Guidelines

### Code Style

- TypeScript strict mode is enabled
- ESLint configuration for code quality
- Consistent use of functional components and hooks
- Comprehensive prop types and interfaces

### Testing Strategy

1. **Unit Tests**: All services and utilities have isolated unit tests
2. **Component Tests**: React components tested with React Testing Library
3. **Integration Tests**: Full workflows tested with multiple components
4. **E2E Tests**: Critical user paths tested with Playwright

### Animation Performance

To maintain smooth animations and crisp text rendering:
- Task bars use SVG for shapes and DOM for text (dual-layer rendering)
- Animations use CSS `transform` and `opacity` (GPU-accelerated)
- Text content never scales during animations
- Fixed font sizes prevent subpixel rendering issues

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

E2E tests run primarily on Chromium for consistency.

## License

MIT

## Contributing

This project follows Test-Driven Development (TDD):
1. Write failing tests first
2. Implement minimal code to pass tests
3. Refactor while keeping tests green
4. Commit with descriptive messages

See [docs/plans/2025-10-11-dynamic-gantt-chart.md](./docs/plans/2025-10-11-dynamic-gantt-chart.md) for the detailed implementation plan.
