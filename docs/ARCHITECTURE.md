# Architecture and interview walkthrough

## Follow one user action

Completing a milestone starts in `ProjectDetail.jsx`. The button sends a PATCH through `api()` with the desired boolean and the project's current `__v` revision. Express parses bounded JSON, checks origin/content type, and authenticates the session cookie. `requireAuth` hashes the opaque token and looks up an unexpired session, then attaches its user.

The workspace route validates IDs and body using Zod, queries the project by **both ID and owner**, checks the browser's revision, finds the embedded milestone, changes it, and saves the project. Mongoose's optimistic concurrency also protects the interval between reading and saving. The response includes the new revision and populated client. React replaces the project and refreshes overview data only after the server confirms success. A failed update leaves the previous data visible with a recoverable error.

## Data model

- **User**: name, unique normalized email, bcrypt password hash, demo marker. Password hashes are excluded from ordinary model queries.
- **Session**: SHA-256 of a 256-bit random token, user reference, expiration. The browser receives only the opaque token in an HTTP-only SameSite=Lax cookie. Expiration is checked on each request; the MongoDB TTL index is cleanup, not authorization.
- **Client**: owner reference, contact name, company, email, notes. An owner index supports workspace queries.
- **Project**: owner and client references, brief, category, status, budget, date-only due date, fixed cover key, archive flag, embedded milestones and delivery links. A compound index supports owner/archive/update-time queries.

Milestones and links are embedded because they belong to one project and are edited with that project. Both arrays are capped at 100 items to bound document growth. Clients remain separate because multiple projects can reference the same person. Dates use validated `YYYY-MM-DD` strings: sorting is chronological without accidental UTC/local midnight conversion. Money is stored as a validated nonnegative decimal with at most two places; an integer-minor-unit ledger would be preferable for actual financial accounting.

## Why this scope

The app is an operational studio tool, not a collection of disconnected CRUD pages. A project change affects the overview, schedule, and project collection. Authentication, per-owner references, validation, concurrency checks, and failure states provide depth without introducing unnecessary infrastructure.

React context holds workspace data; forms and project detail own local state. A larger app could move fetching to a query cache and introduce URL-persisted filters. Express routing is intentionally direct: these small single-document operations do not benefit from a service/repository layer that merely forwards calls. Demo creation is extracted because it spans several models and is reused by seed and HTTP workflows.

## Security decisions and boundaries

- Passwords are bcrypt-hashed with cost 12; byte limits prevent bcrypt's 72-byte truncation ambiguity.
- No JWT or credential is placed in localStorage.
- Server-side sessions can be revoked immediately on logout.
- Owner filters are included in reads and mutations. Client references cannot point into another account.
- Strict Zod schemas reject extra properties such as an injected owner.
- JSON-only state-changing requests, exact allowed-origin checks, and SameSite cookies mitigate cross-site request forgery for the single-origin design.
- Helmet sets security headers; production serves a same-origin application. Link protocols are restricted to HTTP(S); React escapes text; external links use `noopener noreferrer`.
- Auth, demo, and general request rate limits reduce casual abuse but are not a distributed anti-abuse system.
- Infrastructure handles TLS, backups, secrets, MongoDB credentials/access policies, and production monitoring.

## Error contract

Expected failures return `{ error: { message, details? } }` with an appropriate status. Unexpected server errors are logged locally and return a generic 500 message. Validation errors identify fields; conflicts instruct the user to refresh. The API helper preserves the status and details. UI forms retain user input when a save fails.

## Tradeoffs to explain

1. Sessions trade a database lookup per request for straightforward revocation and no token refresh machinery.
2. Embedded milestones simplify atomic project edits but impose bounded arrays.
3. Revision checks prevent lost updates; users must refresh after conflicts instead of automatic merging.
4. Private demo accounts avoid shared mutable sample data but need retention policy before sustained public hosting.
5. Local MongoDB uses a real downloaded server and persistent data directory; automated API tests use separate temporary instances.
6. Project status and milestone progress are independent: a client can approve a project while administrative milestones remain.

## Suggested explanation exercise

Trace a request from the browser button to MongoDB and back. Explain why removing the owner filter is a security bug, why a TTL index alone cannot enforce session expiry, and why the revision must come from the browser. Then demonstrate an invalid budget, a stale edit, a successful milestone update followed by refresh, and signing back into an account with persisted work.
