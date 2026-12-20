-- foreign_keys: off
-- Drops `profession` (profession before captivity is kept) and makes the detention date,
-- settlement and contact person's name optional: an empty string means "not known".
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

INSERT INTO cases_new (
  id, code, name_ua, name_ru, name_lat, birth_date, sex, profession_before, citizenship,
  citizenship2, health, detention_date, place, circumstances, location, location_as_of,
  location_source, status, criminal_case, court, organisations, contact_name,
  contact_relation, contact_phone, release_date, release_circumstances, has_captivity_doc,
  has_consent_doc, data_updated_on, notes, created_at
)
SELECT
  id, code, name_ua, name_ru, name_lat, birth_date, sex, profession_before, citizenship,
  citizenship2, health, detention_date, place, circumstances, location, location_as_of,
  location_source, status, criminal_case, court, organisations, contact_name,
  contact_relation, contact_phone, release_date, release_circumstances, has_captivity_doc,
  has_consent_doc, data_updated_on, notes, created_at
FROM cases;

DROP TABLE cases;
ALTER TABLE cases_new RENAME TO cases;
CREATE INDEX cases_status ON cases (status);
