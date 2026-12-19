# Database fixtures

One file per released schema version: `vN.sql` recreates a database exactly as the
app at schema version N left it, with some data. `tests/migrations.test.ts` upgrades
each fixture to the latest schema and checks the result.

When a release adds a migration, add a fixture for the schema version that release
ships (copy the previous fixture, apply the new migration by hand, add sample rows).
Never change an existing fixture.
