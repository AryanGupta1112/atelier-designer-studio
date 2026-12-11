# AI development record

## Actual status

The requester instructed: **“dont use code0 for now”** and **“Use your recommendations.”** Development therefore proceeded with Codex assistance. Code0 was detected as installed, but no successful Code0-assisted development activity was performed or recorded. The assignment's Code0 requirement is **outstanding**.

Codex assisted with product scoping, React components, Express routes, Mongoose models, validation, tests, accessibility fixes, and documentation. The results were checked through API/database integration tests, browser workflows, production builds, linting, and visual inspection. The developer should read and reproduce these checks, not rely on AI-generated explanations alone.

## Four planned Code0 activities — not yet performed

Use Code0 in this repository and preserve each response or transcript before changing this section into a completed usage log. Record the date, actual assistance, independent verification, and outcome. A prompt alone is not proof of usage.

| Activity                                 | Prompt to run in Code0                                                                                                                                                                           | Independent verification                                                                                                                                                       | Outcome |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| Understand the full-stack milestone flow | “Trace completion of a milestone from the React button through authentication, validation, MongoDB update, and response rendering. Identify the exact files and explain the revision check.”     | Follow `ProjectDetail.jsx`, `api.js`, auth middleware, workspace routes, and Project model; complete/reopen a milestone and reload.                                            | Pending |
| Review account isolation                 | “Review all project and client endpoints for cross-account access or reference-assignment bugs. Propose concrete negative tests.”                                                                | Run the API isolation tests; create two users and verify neither can read or modify the other's resources.                                                                     | Pending |
| Review component accessibility           | “Review Field, Modal, and the project editor for label associations, focus, keyboard access, validation feedback, and mobile behavior.”                                                          | Run browser/accessibility tests and manually use Tab/Escape and mobile navigation.                                                                                             | Pending |
| Refactor or strengthen tests             | “Review the integration suite for missing cases around stale writes, invalid dates, logout, and delivery URL validation. Suggest one meaningful improvement and explain the failure it detects.” | Inspect the suggestion, implement only if useful, run the relevant test, and verify it fails when the protected behavior is intentionally broken in a disposable local change. | Pending |

## Completion template

For each actual activity, replace its pending outcome and add:

```text
Date:
Code0 prompt / transcript reference:
What Code0 suggested:
What I accepted or rejected, and why:
Independent verification (commands and observations):
Final outcome / relevant commit:
```

Do not attribute Codex work to Code0. Do not mark this requirement complete until these interactions have actually happened.
