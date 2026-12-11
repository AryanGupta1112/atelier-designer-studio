# API reference

All paths start with `/api`. Requests with bodies require `Content-Type: application/json`. Authentication uses the `atelier_session` cookie. Responses containing user data are marked `Cache-Control: no-store`.

| Method | Path                                 | Result                                               |
| ------ | ------------------------------------ | ---------------------------------------------------- |
| GET    | `/health`                            | 200 with database state; 503 when disconnected       |
| POST   | `/auth/register`                     | `{name,email,password}` → 201 `{user}` plus cookie   |
| POST   | `/auth/login`                        | `{email,password}` → `{user}` plus cookie            |
| POST   | `/auth/demo`                         | `{}` → 201 isolated sample `{user}` plus cookie      |
| GET    | `/auth/me`                           | Current `{user}`                                     |
| POST   | `/auth/logout`                       | `{}` → 204, deletes session and clears cookie        |
| GET    | `/clients`                           | `{clients}` sorted by name                           |
| POST   | `/clients`                           | Client body → 201 `{client}`                         |
| PATCH  | `/clients/:id`                       | Full client form → `{client}`                        |
| GET    | `/projects`                          | `{projects}` for active workspace                    |
| GET    | `/projects?archived=true`            | Archived `{projects}`                                |
| GET    | `/projects/:id`                      | `{project}` with populated client                    |
| POST   | `/projects`                          | Project body → 201 `{project}`                       |
| PATCH  | `/projects/:id`                      | Partial project fields plus `revision` → `{project}` |
| POST   | `/projects/:id/milestones`           | `{title,dueDate,revision}` → `{project}`             |
| PATCH  | `/projects/:id/milestones/:itemId`   | `{completed,revision}` → `{project}`                 |
| DELETE | `/projects/:id/milestones/:itemId`   | `{revision}` → `{project}`                           |
| POST   | `/projects/:id/deliverables`         | `{title,url,revision}` → `{project}`                 |
| DELETE | `/projects/:id/deliverables/:itemId` | `{revision}` → `{project}`                           |

Client body: `name`, `company`, `email`, `notes`. Optional text defaults to an empty string. Name requires 2–100 characters.

Project body example:

```json
{
  "name": "A considered identity",
  "client": "<an owned client ObjectId>",
  "category": "Brand identity",
  "brief": "A clear and enduring visual identity.",
  "status": "Planning",
  "budget": 12500,
  "dueDate": "2027-03-12",
  "cover": "interior"
}
```

Allowed categories: Brand identity, Interior design, Digital experience, Art direction. Statuses: Planning, In progress, In review, Completed. Cover keys: interior, architecture, studio. Budget range: 0–100,000,000, at most two decimal places. Dates must be real calendar dates formatted YYYY-MM-DD. Milestone and link titles allow 2–150 characters. Link URLs allow HTTP and HTTPS only.

To archive: PATCH `{"archived":true,"revision":<current __v>}`. To restore, set archived false. Every project mutation requires the latest `__v` returned by the API, sent as `revision`.

Common errors: 400 invalid input; 401 missing/expired session; 403 disallowed origin; 404 absent or non-owned record; 409 duplicate email or stale project revision; 413 oversized JSON; 415 non-JSON mutation; 429 rate limit; 500 unexpected server failure. Non-owned resources intentionally look absent.
