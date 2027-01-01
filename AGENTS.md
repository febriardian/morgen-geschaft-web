# Morgen Gesch?ft ? project instructions

Read the shared PDK 0.2.0 principles in `.pdk/rules.md`; project context: `.pdk/stack.md`; load relevant standards through `.pdk/standards/index.md`. These snapshots complement the already installed global PDK rules and skills; do not reinstall duplicate skills.

- Preserve the frontend/backend npm workspace architecture and existing business behavior. Use Node.js 22 or newer.
- Run one-shot tests with `npm test`, `npm test -w frontend`, `npm test -w backend`, or `npm run test:pdk`. They use the single PDK artifact lifecycle. Watch/dev processes remain native.
- Only marked runs under `.pdk-artifacts/` are eligible for cleanup. Preview with `npm run artifacts:plan`. Never adopt or delete legacy logs/backups/uploads to satisfy retention.
- Keep unrelated Git changes separate. The user has authorized automatic local commits for this project through PDK; verify the effective policy with `pdk git-policy --project PATH`. After each completed task, run relevant tests and artifact cleanup, review the diff and secrets, then stage only that task's scope and create a Conventional Commit. Do not commit on each file save. Automatic push/merge remain disabled; `.pdk/local.json` must stay ignored.
- Reuse existing docs under `docs/`; update `PROJECT_TREE.md` through `npm run tree` after structural changes.
- Keep first-party code and stylesheet files at 500 lines or fewer. Split by responsibility and preserve public exports, route contracts, and CSS order. Run npm run check:lines; generated files, dependencies, docs, and the managed PDK runtime are excluded.
