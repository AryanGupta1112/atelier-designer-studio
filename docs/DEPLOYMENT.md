# Deployment

## One server, one origin

Build the frontend and let Express serve it. This avoids a cross-origin cookie configuration and keeps API and UI deployment together.

1. Provision MongoDB (Atlas or an independently managed server).
2. Set `MONGODB_URI`, `NODE_ENV=production`, and `APP_ORIGIN` to the final HTTPS origin.
3. Run `npm ci && npm run build` during the build phase.
4. Run `npm start` on the platform's assigned `PORT`.
5. Check `/api/health` and test register/login, a project mutation, page refresh, and logout at the final origin.

Do not use the local database runner as hosted database infrastructure. Production cookies require HTTPS. Back up MongoDB, restrict database access, and configure retention for demo accounts. Multi-instance hosting needs a shared rate-limit store. Only set `TRUST_PROXY=1` when there is exactly one trusted proxy between visitors and Express; this is an explicit topology assumption, not a general deployment toggle.

## Render API with Vercel frontend

The repository includes a Render Blueprint (`render.yaml`) and Vercel configuration (`vercel.ts`) for a split deployment. Render serves the Express API; Vercel serves the Vite build and proxies `/api/*` to Render. The proxy keeps browser requests on the Vercel origin, which is important for the app's same-origin session cookie.

Current deployment:

- Frontend: [https://atelier-designer-studio.vercel.app](https://atelier-designer-studio.vercel.app)
- Health check: [https://atelier-designer-studio.vercel.app/api/health](https://atelier-designer-studio.vercel.app/api/health)
- Render API: [https://atelier-api-mag4.onrender.com](https://atelier-api-mag4.onrender.com)
- Status: health endpoint returned HTTP 200 with MongoDB connected; demo session endpoint returned HTTP 201 from the Vercel origin.

1. Create a persistent MongoDB Atlas database and copy its application connection URI. Do not commit it or put it in Vercel.
2. In Render, create a Blueprint from this repository. Choose the Singapore region and the Free web service for a demo deployment. Supply `MONGODB_URI` and `APP_ORIGIN` when prompted; set the latter to the final HTTPS Vercel production domain. Keep the database URI secret.
3. In Vercel, import the same repository with the repository root as the project root. Set the Production environment variable `RENDER_API_URL` to the Render service origin, such as `https://atelier-api.onrender.com` (no trailing slash). `vercel.ts` configures the workspace build, SPA fallback, and API proxy.
4. If Vercel assigns or changes the production domain, update Render's `APP_ORIGIN` to match it exactly, then redeploy the Render service.
5. Verify the Vercel site, `/api/health`, demo workspace, registration, login, refresh, and logout.

The Render Blueprint build command uses `npm ci --include=dev` because the Vite compiler is a development dependency and Render sets `NODE_ENV=production`; `npm start` then runs the production server. The Render Free web service sleeps after 15 minutes without traffic and may take about a minute to wake. Its local filesystem is ephemeral, so MongoDB Atlas must hold all application data. This free plan is suitable for evaluation/demo use, not a production availability commitment. See [Render Free service limits](https://render.com/docs/free), [Render Blueprints](https://render.com/docs/blueprint-spec), [Vercel programmatic config](https://vercel.com/docs/project-configuration/vercel-ts), and [Vercel external rewrites](https://vercel.com/docs/routing/rewrites).

The local runner copies the MongoDB executable from `node_modules` into `.local/mongodb-binaries` before it starts the database, avoiding Windows locks if dependencies are reinstalled while MongoDB is running. Ensure port 27017 is available before starting it.

## Docker

```bash
docker compose up --build
```

The included Compose configuration runs the production-built frontend with **development cookie settings** at http://localhost:4000 for local evaluation. It uses a named MongoDB volume for persistence. The Dockerfile itself defaults to production; Compose explicitly sets local HTTP mode through the `SERVE_CLIENT=true` switch. For real hosting use HTTPS, `NODE_ENV=production`, a suitable `APP_ORIGIN`, authenticated MongoDB, and platform secret management. Never expose the unauthenticated development MongoDB service publicly.

The Compose database port is not published to the host. The web server is bound to localhost in the local configuration. Stopping Compose preserves data; deleting its volume removes that data.
