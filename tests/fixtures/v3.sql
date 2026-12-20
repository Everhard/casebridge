-- Schema version 3 (release 0.2.0): `profession` dropped; detention date, settlement and
-- contact person's name optional.
CREATE TABLE settings (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   ) STRICT;

-- Created under another name and renamed, as migration 0003 does: SQLite then stores the
-- name in quotes, exactly as in a real database.
CREATE TABLE cases_new (
  id                 INTEGER PRIMARY KEY,
  code               TEXT NOT NULL UNIQUE,
  name_ua            TEXT NOT NULL,
  name_ru            TEXT NOT NULL DEFAULT '',
  name_lat           TEXT NOT NULL DEFAULT '',
  birth_date         TEXT NOT NULL,
  sex                TEXT NOT NULL CHECK (sex IN ('male', 'female')),
  profession_before  TEXT NOT NULL DEFAULT '',
  citizenship        TEXT NOT NULL DEFAULT '',
  citizenship2       TEXT NOT NULL DEFAULT '',
  health             TEXT NOT NULL DEFAULT '',
  detention_date     TEXT NOT NULL DEFAULT '',
  place              TEXT NOT NULL DEFAULT '',
  circumstances      TEXT NOT NULL DEFAULT '',
  location           TEXT NOT NULL DEFAULT '',
  location_as_of     TEXT NOT NULL DEFAULT '',
  location_source    TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL CHECK (status IN ('held', 'missing', 'check', 'free')),
  criminal_case      TEXT NOT NULL CHECK (criminal_case IN ('yes', 'no', 'unknown')),
  court              TEXT NOT NULL DEFAULT '',
  organisations      TEXT NOT NULL DEFAULT '',
  contact_name       TEXT NOT NULL DEFAULT '',
  contact_relation   TEXT NOT NULL CHECK (
                       contact_relation IN
                       ('mother', 'father', 'wife', 'husband', 'son', 'daughter', 'sibling', 'other')
                     ),
  contact_phone      TEXT NOT NULL DEFAULT '',
  release_date       TEXT NOT NULL DEFAULT '',
  release_circumstances TEXT NOT NULL DEFAULT '',
  has_captivity_doc  INTEGER NOT NULL DEFAULT 0 CHECK (has_captivity_doc IN (0, 1)),
  has_consent_doc    INTEGER NOT NULL DEFAULT 0 CHECK (has_consent_doc IN (0, 1)),
  data_updated_on    TEXT NOT NULL,
  notes              TEXT NOT NULL DEFAULT '',
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;
ALTER TABLE cases_new RENAME TO cases;

CREATE INDEX cases_status ON cases (status);

INSERT INTO settings (key, value) VALUES ('language', 'uk');

INSERT INTO cases (
  code, name_ua, name_ru, name_lat, birth_date, sex, profession_before, citizenship,
  health, detention_date, place, circumstances, location, status, criminal_case,
  contact_name, contact_relation, contact_phone, has_captivity_doc, has_consent_doc,
  data_updated_on, notes, created_at
) VALUES (
  'CB-2026-0001', 'Петренко Іван Петрович', 'Петренко Иван Петрович', 'Petrenko Ivan',
  '1985-04-12', 'male', 'Механік', 'Україна', 'Без особливостей', '2022-03-10', 'Гостомель',
  'Затриманий на блокпосту', 'СІЗО-2', 'held', 'yes', 'Петренко Ольга', 'wife',
  '+380501234567', 1, 1, '2026-11-30', 'Тестова справа', '2026-12-01T10:00:00.000Z'
);

-- Optional fields left empty.
INSERT INTO cases (
  code, name_ua, birth_date, sex, status, criminal_case, contact_relation, data_updated_on,
  created_at
) VALUES (
  'CB-2026-0002', 'Коваленко Марія Іванівна', '1990-02-02', 'female', 'missing', 'unknown',
  'other', '2026-12-15', '2026-12-15T09:00:00.000Z'
);

PRAGMA user_version = 3;
