# Development

CaseBridge is a desktop application built with Electron, React and TypeScript
(electron-vite). This page is for people who build and release the app; users start
with the [README](../README.md).

## Requirements

- Node.js 24+
- npm 11+

## Development

```bash
npm install
npm run dev
```

## Checks

```bash
npm run typecheck
npm run lint
npm run format
```

## Build

```bash
npm run build         # build into out/
npm run build:linux   # AppImage + deb in dist/
npm run build:win     # NSIS installer
npm run build:mac     # dmg
```

## Tests

```bash
npm test            # single run
npm run test:watch  # watch mode
```

## Database and migrations

Data is stored in the SQLite file `casebridge.db` in the per-user application data
directory:

- Linux: `~/.config/CaseBridge/`
- Windows: `%APPDATA%\CaseBridge\`
- macOS: `~/Library/Application Support/CaseBridge/`

In development mode (`npm run dev`) the project's `data/casebridge.db` is used instead.
Backups are written to the `backups` folder next to the database; backups left next to
the database by version 0.3.0 and earlier are moved there at start. The schema is updated automatically when
a new version starts:

1. The application compares the schema version in the file (`PRAGMA user_version`) with
   the number of migrations.
2. If the database is newer than the application knows about, it refuses to start and asks
   the user to update.
3. Before migrating, a backup `backups/casebridge.backup-v<N>-<time>.db` is created next to
   the database (the 5 most recent are kept).
4. Each migration runs in its own transaction; on failure the database stays at the
   previous version and the user is shown the path to the backup.

### Changing the database schema

1. Add a file `src/main/db/migrations/NNNN_description.sql` with the next number
   (or a `.ts` file exporting `up(db)` for data migrations that need code).
2. **Do not modify or delete** migrations that have already shipped in a release.
3. Do not write `BEGIN`/`COMMIT` in a migration: the application opens the transaction.
4. If a table has to be rebuilt (changing a column type or constraints), put
   `-- foreign_keys: off` on the first line of the SQL file.
5. Update the schema snapshot: `npx vitest run -u`, review the changes in
   `tests/__snapshots__/` and commit them.
6. Before a release, add `tests/fixtures/vN.sql` for the new schema version
   (see [`tests/fixtures/README.md`](../tests/fixtures/README.md)).

## Releasing

Users get new versions through the built-in updater: the app checks GitHub Releases
shortly after start and every 4 hours, downloads a newer version in the background and
offers a **Restart and update** button at the bottom of the sidebar. An update that was
not installed this way is installed when the app is closed. Auto-update works for the
Windows installer, the AppImage and the deb package.

To publish a version:

1. `npm version patch` (or `minor` / `major`): updates the version and creates a `vX.Y.Z`
   commit and tag.
2. `git push --follow-tags`: the **Release** workflow ([`.github/workflows/release.yml`](../.github/workflows/release.yml))
   builds Windows and Linux packages and uploads them to a draft GitHub release.
   The workflow first creates one draft release for the tag, then all builds upload to it.
   If the tag has to be pushed again, delete its draft on GitHub first: the workflow stops
   when a release with this tag already exists.
3. On GitHub, open the draft release, fill in **What's new** and press **Publish**.
   Only published releases are offered to users. The title and the download table
   (from [`.github/release-notes.md`](../.github/release-notes.md)) are added by the workflow.

The macOS build (one universal `.dmg` for Intel and Apple Silicon) is not signed by
Apple, so it does not auto-update: macOS users download new versions manually.

Windows builds are not code-signed, so on first install Windows SmartScreen shows a
warning ("More info" → "Run anyway"). It does not affect updates.
