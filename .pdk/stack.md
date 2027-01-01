# Existing workspace ? React preset + Node backend

- Frontend: React 18, Vite 7, React Router, Tailwind, Firebase client; feature components/hooks in `frontend/src/features`. Keep `frontend/config/vite.config.js` and `frontend/vitest.config.js` authoritative.
- Backend: Node.js >=22 ESM, Express 4, Firebase Admin; routes/services/middleware in `backend/src`. Entry `backend/app.js`; Node built-in test runner in `backend/tests`.
- Data: Firestore rules/indexes in `firebase/`; Redis is an existing optional service. Preserve transaction rules, database IDs, backups and access boundaries. No schema migration is part of integration.
- Tests: existing Vitest 4 + Testing Library/jsdom and node:test. `scripts/test.mjs` adapts both into one root PDK runtime. Cache, temporary files, reports and capped logs use `PDK_ARTIFACT_DIR`.
- Optional Playwright uses ephemeral browser contexts, failure-only screenshot/trace, video off. Its dependency/browser installations are not present and are not installed by PDK.
- Retention: 7 days, at most 3 reports, 500 MiB target. Active runs can exceed that target; unknown/protected data halts cleanup. Native dev/build caches and permanent data remain outside cleanup.
- Local setup/deployment: link from root README to existing infrastructure runbooks. PM2/Nginx local, Node/static hosting in production. No Docker/framework replacement or deployment requested.
- Lint/format: root ESLint and Prettier remain authoritative; PDK runtime/artifacts are excluded from repository-wide formatting/lint. Existing lint warnings are not silently reclassified.
- Git: preserve existing branch/history and keep unrelated changes separate. PDK status/diff/secret checks enabled; the user authorized automatic local commits after completed work passes validation. Verify the project-bound `.pdk/local.json` through `pdk git-policy`; it stays ignored. Automatic push/merge remain disabled.
- Read global skills on demand; no project-local skill copies. No speculative performance refactor or database write.
