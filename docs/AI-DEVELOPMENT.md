# AI development experience — Code0

The project author ran these four review prompts in the Code0 VS Code extension and shared the responses for independent verification. The entries below distinguish Code0's suggestions from what was checked in the source and tests. Code0 was used for review; Codex performed the independent verification and the test change in activity 4.

## 1. Trace a milestone update

**Code0 task:** Trace a milestone completion from React through the API, authentication, validation, MongoDB persistence, and the response; explain stale update handling.

**How Code0 helped:** It mapped the flow across `ProjectDetail.jsx`, `api.js`, `auth.js`, `workspace.js`, the Project model, schemas, and error handling. It identified both the request revision pre-check and Mongoose optimistic concurrency.

**Independent verification:** Read those implementation paths and ran `npm test`. The suite passed all 14 tests, including milestone completion/persistence and rejection of a stale revision with HTTP 409. The browser workflow also completes a milestone, reloads, and confirms it remains complete; GitHub Actions passed that workflow.

**Outcome:** The flow and stale-write explanation matched the implementation. Accepted as a useful architecture walkthrough.

## 2. Review account isolation

**Code0 task:** Review project and client routes for cross-account access and unsafe client assignment; identify risks and negative tests without editing files.

**How Code0 helped:** It highlighted owner-scoped lookups, route-level authentication, strict request schemas, client ownership checks, and useful cross-account negative-test cases.

**Independent verification:** Inspected `workspace.js`, the Mongoose models, Zod schemas, and API tests. `npm test` passed all 14 tests. Existing coverage verifies isolated lists, cross-user project reads and writes, client update isolation, foreign-client assignment rejection, owner-field injection rejection, and malformed IDs. The suggested cases are useful as a broader checklist; not every individual case in Code0's list has a separate assertion today.

**Outcome:** No cross-account access issue was found in the reviewed paths. Accepted the core assessment, with the test-coverage boundary recorded above.

## 3. Review accessibility

**Code0 task:** Review shared fields, dialogs, the project editor, validation feedback, keyboard behavior, and mobile navigation without editing files.

**How Code0 helped:** It surfaced areas to inspect, including focus visibility, mobile drawer focus/scroll behavior, and the small milestone toggle target.

**Independent verification:** Inspected the cited React components and styles and checked the browser workflow results. Two reported issues were false positives: the completed-milestones checkbox is inside a `<label>`, so its accessible name is associated; and the dialog receives guarded `onClose={() => !busy && onClose()}` callbacks, so Escape/backdrop dismissal is blocked while saving. The empty project-cover alt text is intentional because the card has a text link name and the image is decorative. The mobile drawer's focus and background-scroll behavior remains a possible improvement; this review did not establish a blocking accessibility defect.

**Outcome:** Used Code0's report as a review checklist, rejected the incorrect findings above, and did not make code changes based on unverified claims.

## 4. Review test coverage

**Code0 task:** Review stale writes, invalid dates, logout, and delivery-link tests; recommend one valuable improvement.

**How Code0 helped:** It recommended testing delivery URLs with schemes beyond `javascript:` such as `data:`, `mailto:`, `ftp:`, and `file:`. The server already restricts links to HTTP and HTTPS, but the original test only exercised one rejected scheme.

**Independent verification and change:** Confirmed the Zod schema rejects every protocol except `http:` and `https:`. Expanded the delivery-link integration test to assert HTTP 400 for `javascript:`, `data:`, `mailto:`, `ftp:`, and `file:` URLs, while retaining the valid HTTPS create/remove checks. The API suite passed all 14 tests after the change.

**Outcome:** Adopted the recommendation as a regression-test improvement; it guards the protocol allowlist against future weakening.
