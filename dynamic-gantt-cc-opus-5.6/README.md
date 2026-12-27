# Dynamic Project Timeline

A browser-only quarterly timeline (Q1 2025 to Q4 2028) with one swimlane per team, several named
timelines, and animated switching between them. There is no backend.

**Data is not saved between sessions.** Refreshing the page clears it, so use Export to keep your
work and Import to load it again.

## Development

Requires Node 22.13 or newer.

```sh
npm install
npx playwright install chromium   # once, for the end-to-end tests
npm run dev
```

| Command                 | Purpose                                         |
| ----------------------- | ----------------------------------------------- |
| `npm run check`         | Formatting, lint, tests, type-check and build   |
| `npm run test:coverage` | Tests with the coverage threshold on the domain |
| `npm run test:e2e`      | Browser tests against the production build      |
| `npm run build`         | Production build in `dist/`                     |

## Deployment

Copy `dist/` to any static host, at any path. It must be served over HTTP; opening `index.html`
from disk does not work.

## File format

See `tests/fixtures/example-project.json`. `scenarios` are timelines and `swimlanes` are teams.
Imported files are checked in full, and nothing is loaded if there is any problem.

`APP-PLAN.md` covers the architecture, conventions and design decisions.
