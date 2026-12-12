# Atelier

**Your work, considered.** A full-stack workspace for independent designers who need a clear view of their clients, projects, commitments, and finished work.

Built with **MongoDB, Express, React, and Node.js**. Atelier combines a portfolio-inspired interface with real authenticated, persistent workflows—not a static dashboard.

![Atelier studio overview](docs/screenshots/overview.png)

## The problem

Small creative studios often scatter client details, project briefs, deadlines, and delivery links across notes and spreadsheets. Atelier gives each project a single workspace, with an overview that surfaces what needs attention next.

## Features

- Register, sign in, and sign out using server-revocable, HTTP-only cookie sessions.
- Explore a private demo copy with three fictional clients and projects; no shared demo credentials.
- Create and edit clients, contact details, and contextual notes.
- Create and edit projects with a brief, client, discipline, status, budget, due date, and cover.
- Switch between project grid and table views; search and filter by status.
- Add, complete, reopen, and remove dated milestones.
- Store validated HTTP/HTTPS delivery links without copying files from their original provider.
- See upcoming and overdue milestones across projects in the schedule.
- Archive and restore projects without losing their details.
- Use responsive layouts, native keyboard-accessible dialogs, reduced motion, loading/error/empty states, and explicit destructive-action confirmations.

Budget values are recorded in USD; they are project estimates, not invoices or revenue. Completion percentages describe milestones, independently of project status.

## Quick start

Requirements: **Node.js 22.12+** (Node 24 recommended), npm, and MongoDB. An internet connection is needed for the initial dependency and local MongoDB binary downloads. Fonts and images are served locally after installation.

```bash
npm ci
```

In terminal 1, start the bundled local database runner:

```bash
npm run db:local
```

This runs an actual MongoDB `mongod` process on `127.0.0.1:27017`, backed by persistent WiredTiger files in `.local/mongo`. It is not a mocked database. The launcher copies the installed MongoDB executable into `.local/mongodb-binaries` and runs it from there, outside npm's dependency cache. Keep the terminal open. If MongoDB is already listening on port 27017, use that server and skip this command.

**Windows note:** An older MongoDB process may still be running from `node_modules`. `npm ci` can’t replace its executable while Windows has it locked. Stop that MongoDB process before running `npm ci`, then run `npm install` if `npm ci` was interrupted. The database launcher now copies the executable into `.local/mongodb-binaries` before starting it, outside `node_modules`, so later installs cannot lock that running file.

If the old MongoDB process was left running after a failed setup, first stop it from its original terminal with **Ctrl+C**. If that terminal is closed, find `mongod-x64-win32-8.3.16.exe` in Task Manager and end that process. Then run `npm install`. For the immediate run, if `http://localhost:5173` is already available, skip `npm run db:local` and use `npm run dev` in a second terminal; port 27017 is already occupied by the existing MongoDB server. In later runs the database launcher will use `.local/mongodb-binaries/mongod.exe`.

In terminal 2:

```bash
npm run dev
```

Open **http://localhost:5173**. Select **Explore the demo workspace** or create an account. Use this exact hostname with the default origin configuration.

### Use your own MongoDB / Atlas

Copy `.env.example` to `.env` in the repository root and set:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/atelier
PORT=4000
APP_ORIGIN=http://localhost:5173
NODE_ENV=development
```

For Atlas, replace `MONGODB_URI` with your connection string. Do not commit `.env`. No database credentials are included in the project.

### Optional seed for an existing empty account

The demo button is the easiest way to explore. To add the same fictional content to your own registered, empty account:

```powershell
$env:SEED_EMAIL='your-account@example.com'
npm run seed
```

On macOS/Linux: `SEED_EMAIL=your-account@example.com npm run seed`. Seeding refuses a workspace that already has clients or projects.

## Architecture

```text
client/src/
  pages/          Overview, projects, client directory, schedule, auth, project detail
  components/     Shared UI primitives and editing forms
  lib/api.js      Fetch/error boundary and display utilities
  App.jsx         Authentication bootstrap, shell, shared workspace state
server/src/
  routes/         Auth and owner-scoped resource endpoints
  models/         User, Session, Client, Project (embedded milestones/delivery links)
  middleware/     Session authentication
  lib/            Request schemas, errors, fictional demo creation
  app.js          Express composition and security middleware
  index.js        Database connection, HTTP listener, graceful shutdown
server/test/      API integration tests against real isolated MongoDB
tests/            Browser workflow and accessibility tests
scripts/          Local database and screenshot tooling
```

```mermaid
flowchart LR
  R[React + Vite] -->|JSON + HTTP-only cookie| E[Express routes]
  E --> V[Zod validation and session middleware]
  V --> M[Mongoose models]
  M --> D[(MongoDB)]
  D --> U[Users and hashed sessions]
  D --> C[Owner-scoped clients]
  D --> P[Projects with milestones and delivery links]
```

Each resource query includes the authenticated owner. Client references are checked against the same owner before assignment. Projects embed milestones and delivery links because they share one lifecycle; project updates use a revision plus Mongoose optimistic concurrency to reject stale writes with HTTP 409. See [the architecture walkthrough](docs/ARCHITECTURE.md) and [API reference](docs/API.md).

## Scripts and checks

| Command                | Purpose                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | React/Vite on 5173 and Express on 4000                          |
| `npm run db:local`     | Persistent local MongoDB development process                    |
| `npm run build`        | Production React build                                          |
| `npm start`            | Express server; serves React when NODE_ENV=production           |
| `npm test`             | API and database integration tests (isolated temporary MongoDB) |
| `npm run test:e2e`     | Browser workflows; requires local MongoDB running               |
| `npm run lint`         | ESLint and React Hooks checks                                   |
| `npm run format:check` | Verify formatting                                               |
| `npm run screenshots`  | Capture desktop/mobile demo screenshots                         |

For browser tests, install the browser once:

```bash
npx playwright install chromium
npm run test:e2e
```

Alternatively use an installed Google Chrome: set `PLAYWRIGHT_CHANNEL=chrome`. The Playwright configuration starts the app automatically and reuses a local development server when available. Browser tests create synthetic records in the configured development database; use a dedicated database when running them against your own MongoDB instance.

See [testing notes](docs/TESTING.md) for verified results, coverage, and debugging outcomes. GitHub Actions runs lint, formatting, build, API tests, and browser tests.

## Demonstration

1. Enter the demo workspace and inspect the overview and upcoming commitments.
2. Open **A quieter kind of luxury**, complete a milestone, and reload to confirm persistence.
3. Add a dated milestone and an HTTPS delivery link.
4. Change the project status; view it in the project list and schedule.
5. Archive the project, open the archive, and restore it.
6. Create an account to see the empty state, add a client, and start an original project.

| Welcome                                  | Project workspace                        |
| ---------------------------------------- | ---------------------------------------- |
| ![Welcome](docs/screenshots/welcome.png) | ![Project](docs/screenshots/project.png) |

| Client directory                         | Mobile overview                        |
| ---------------------------------------- | -------------------------------------- |
| ![Clients](docs/screenshots/clients.png) | ![Mobile](docs/screenshots/mobile.png) |

## Production deployment

The app supports a single-origin deployment: Express serves both `/api` and the compiled React app. Build with `npm ci && npm run build`, then run `npm start` with:

```dotenv
NODE_ENV=production
MONGODB_URI=<your production MongoDB URI>
APP_ORIGIN=https://your-app.example
PORT=4000
```

HTTPS is required in production because session cookies are secure. `APP_ORIGIN` must match the browser origin exactly. Set `TRUST_PROXY=1` **only** when the server is behind exactly one trusted reverse proxy. Static front-end-only hosting will not run this application. A Dockerfile and Compose configuration are included for reproducible self-hosting. See [deployment notes](docs/DEPLOYMENT.md).

### Live demo

- **Application:** [atelier-designer-studio.vercel.app](https://atelier-designer-studio.vercel.app)
- **API health:** [atelier-designer-studio.vercel.app/api/health](https://atelier-designer-studio.vercel.app/api/health)
- **API host:** [atelier-api-mag4.onrender.com](https://atelier-api-mag4.onrender.com)

The deployed health endpoint was verified to return `200` with MongoDB connected. The demo workspace creates a private fictional copy for each visitor. Render's free service can sleep when idle and may take time to wake. Screenshots above are from the working application.

The repository includes Render and Vercel configuration for this split deployment. See [deployment steps and environment settings](docs/DEPLOYMENT.md#render-api-with-vercel-frontend).

## AI development experience / Code0

Code0 in VS Code was used for four genuine development reviews: tracing the milestone update flow, reviewing account isolation, reviewing accessibility, and assessing test coverage. Its findings were checked against the implementation and test results; incorrect accessibility findings were documented, and a useful protocol-validation test recommendation was adopted. See the [Code0 activity and verification log](docs/AI-DEVELOPMENT.md) for the prompts, outcomes, and independent checks. Codex also assisted with implementation, debugging, testing, and documentation.

## Known limitations

- Single-user workspaces; no invitations, team roles, client portal, email notifications, password reset, or email verification.
- Delivery links only; no file uploads, file permission checks, invoicing, or payment processing.
- Fixed USD display and local-calendar date presentation. No currency conversion or recurring milestones.
- Lists load the current user's full dataset. Pagination, client-side query caching, and full-text indexing are future scaling work.
- Rate limiting is in-process; a multi-instance deployment needs a shared rate-limit store.
- Demo data is private per visitor but retained in MongoDB until administratively removed. A public production deployment should add retention and abuse monitoring before opening unrestricted demos.
- Demo seeding uses compensating cleanup rather than a multi-document transaction so it works with local standalone MongoDB. A crash during seeding can leave partial demo data.
- Removing a milestone or link is permanent after confirmation; project archiving is reversible. Clients can be edited but not deleted in this version.

## Credits

Photography is sourced from Unsplash and used as illustrative demo imagery; these are not completed client projects. Fonts are self-hosted through Fontsource (Manrope and Bodoni Moda). Icons are Lucide. See [asset provenance](docs/ASSETS.md). Application source is MIT licensed; third-party assets retain their own licenses.
