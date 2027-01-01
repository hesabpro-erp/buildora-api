# Buildora AI engine

Backend for Buildora AI: a natural-language brief goes in, a real runnable front-end project
comes out, and it is served at a real preview URL.

- `POST /api/session` – workspace token
- `POST /api/projects` – create a project from a brief
- `POST /api/projects/:id/build` – generate with a live model (background job, poll the project)
- `POST /api/projects/:id/chat` – apply a change in plain language
- `PUT  /api/projects/:id/files` – save a file
- `POST /api/projects/:id/deploy` – publish a snapshot to `/s/:slug/`
- `GET  /preview/:id/` – live preview of current files
- `GET  /api/health` – provider health, quota and cooldowns

Models go through one router (`lib/ai.js`) over several free-tier providers (`lib/providers.js`).
Keys are environment variables only. If every provider fails the API reports a real failure and
never claims a build that did not happen. Generated sites are served with a CSP sandbox + nosniff.

