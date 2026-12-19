# CaseBridge

Desktop application built with Electron + React + TypeScript (electron-vite).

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
Backups are written next to the database. The schema is updated automatically when
a new version starts:

1. The application compares the schema version in the file (`PRAGMA user_version`) with
   the number of migrations.
2. If the database is newer than the application knows about, it refuses to start and asks
   the user to update.
3. Before migrating, a backup `casebridge.backup-v<N>-<time>.db` is created next to the
   database (the 5 most recent are kept).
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
   (see `tests/fixtures/README.md`).
