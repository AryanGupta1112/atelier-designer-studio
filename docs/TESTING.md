# Testing and debugging record

## Verified locally

Run the API suite and browser suite separately; both start isolated demo/workspaces.

```bash
npm test
```

14 integration tests pass against a real isolated MongoDB 8 process. Coverage: health state, anonymous rejection, registration rules, bcrypt storage, cookie flags, duplicate email, invalid login, CSRF origin checks, content types, owner spoofing, client edit, budgets and real dates, client-reference ownership, cross-account reads/writes, revision conflicts, milestone add/complete/remove, unsafe-link rejection, delivery links, archive/restore, independently seeded demo data, logout, persistent sign-in, and expired sessions.

```bash
npm run lint
npm run build
npm audit --omit=dev
```

These passed locally. Production dependencies report zero known vulnerabilities.

Browser integration tests use Playwright and an installed browser. The app runs against the project's development MongoDB; test records are synthetic.

```bash
npm run db:local
# another terminal
npm run test:e2e
```

Three browser workflows cover demo project actions, new account/client/project creation and persistence across sign-out, plus mobile navigation, horizontal-overflow checks, and dialog focus/keyboard behavior. When running under Chrome, use `PLAYWRIGHT_CHANNEL=chrome` in PowerShell if a bundled Playwright Chromium is not installed. Playwright can install its browser with `npx playwright install chromium`.

The production dependency audit passed. The default Playwright browser download is approximately 314 MB and completed only partially in this Windows environment; Google Chrome is installed and can run the browser tests instead.

The design detector first found an unnecessarily thick top border on the compact calendar control and a width transition on the progress bar. The calendar uses a square outline, progress now uses transform transitions, and field names/descriptions have been separated for accessible labels. The detector's HTML/CSS parser modules were unavailable, so it reported that it used regex fallback; treat its result as a useful limited pass, not proof of accessibility. Browser accessibility tests and explicit mobile layout checks provide additional evidence.

Initial browser runs exposed ambiguous email fields, mistaken empty-state copy, off-screen mobile navigation, and headless Chromium differences in native dialog autofocus. The forms use programmatically associated labels, tests scope repeated fields and assert actual copy, and dialogs support direct keyboard focus and Escape-to-close. Mobile navigation is scrollable; the mobile viewport showed no horizontal overflow.
