-- Schema version 1: settings only (first release with a database).
CREATE TABLE settings (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   ) STRICT;

INSERT INTO settings (key, value) VALUES ('language', 'uk');

PRAGMA user_version = 1;
