# Deployment

## One server, one origin

Build the frontend and let Express serve it. This avoids a cross-origin cookie configuration and keeps API and UI deployment together.

1. Provision MongoDB (Atlas or an independently managed server).
2. Set `MONGODB_URI`, `NODE_ENV=production`, and `APP_ORIGIN` to the final HTTPS origin.
3. Run `npm ci && npm run build` during the build phase.
4. Run `npm start` on the platform's assigned `PORT`.
5. Check `/api/health` and test register/login, a project mutation, page refresh, and logout at the final origin.

Do not use the local database runner as hosted database infrastructure. Production cookies require HTTPS. Back up MongoDB, restrict database access, and configure retention for demo accounts. Multi-instance hosting needs a shared rate-limit store. Only set `TRUST_PROXY=1` when there is exactly one trusted proxy between visitors and Express; this is an explicit topology assumption, not a general deployment toggle.

The local runner copies the MongoDB executable from `node_modules` into `.local/mongodb-binaries` before it starts the database, avoiding Windows locks if dependencies are reinstalled while MongoDB is running. Ensure port 27017 is available before starting it.

## Docker

```bash
docker compose up --build
```

The included Compose configuration runs the production-built frontend with **development cookie settings** at http://localhost:4000 for local evaluation. It uses a named MongoDB volume for persistence. The Dockerfile itself defaults to production; Compose explicitly sets local HTTP mode through the `SERVE_CLIENT=true` switch. For real hosting use HTTPS, `NODE_ENV=production`, a suitable `APP_ORIGIN`, authenticated MongoDB, and platform secret management. Never expose the unauthenticated development MongoDB service publicly.

The Compose database port is not published to the host. The web server is bound to localhost in the local configuration. Stopping Compose preserves data; deleting its volume removes that data.
