-- Schema version 4 (release 0.3.0): places as directories. The tables are created as
-- releases 0.2.0 and 0.3.0 create them, so the stored SQL matches a real database.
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

CREATE TABLE regions (
  id        INTEGER PRIMARY KEY,
  country   TEXT NOT NULL CHECK (length(country) = 2),
  code      TEXT UNIQUE,
  name      TEXT NOT NULL,
  name_key  TEXT NOT NULL,
  UNIQUE (country, name_key)
) STRICT;

CREATE TABLE settlements (
  id        INTEGER PRIMARY KEY,
  region_id INTEGER NOT NULL REFERENCES regions (id) ON DELETE RESTRICT,
  name      TEXT NOT NULL,
  name_key  TEXT NOT NULL,
  kind      TEXT NOT NULL DEFAULT '' CHECK (kind IN ('', 'city', 'town', 'village')),
  UNIQUE (region_id, name_key)
) STRICT;

ALTER TABLE cases ADD COLUMN detention_country TEXT NOT NULL DEFAULT '';
ALTER TABLE cases ADD COLUMN detention_region_id INTEGER
  REFERENCES regions (id) ON DELETE RESTRICT;
ALTER TABLE cases ADD COLUMN detention_settlement_id INTEGER
  REFERENCES settlements (id) ON DELETE RESTRICT;
ALTER TABLE cases ADD COLUMN location_country TEXT NOT NULL DEFAULT '';
ALTER TABLE cases ADD COLUMN location_region_id INTEGER
  REFERENCES regions (id) ON DELETE RESTRICT;
ALTER TABLE cases ADD COLUMN location_settlement_id INTEGER
  REFERENCES settlements (id) ON DELETE RESTRICT;

CREATE INDEX cases_detention_region ON cases (detention_region_id);
CREATE INDEX cases_detention_settlement ON cases (detention_settlement_id);
CREATE INDEX cases_location_region ON cases (location_region_id);
CREATE INDEX cases_location_settlement ON cases (location_settlement_id);
CREATE INDEX settlements_region ON settlements (region_id);
  

INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-43', 'Автономна Республіка Крим', 'автономна республіка крим');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-05', 'Вінницька область', 'вінницька область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-07', 'Волинська область', 'волинська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-12', 'Дніпропетровська область', 'дніпропетровська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-14', 'Донецька область', 'донецька область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-18', 'Житомирська область', 'житомирська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-21', 'Закарпатська область', 'закарпатська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-23', 'Запорізька область', 'запорізька область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-26', 'Івано-Франківська область', 'івано-франківська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-30', 'Київ', 'київ');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-32', 'Київська область', 'київська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-35', 'Кіровоградська область', 'кіровоградська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-09', 'Луганська область', 'луганська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-46', 'Львівська область', 'львівська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-48', 'Миколаївська область', 'миколаївська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-51', 'Одеська область', 'одеська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-53', 'Полтавська область', 'полтавська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-56', 'Рівненська область', 'рівненська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-40', 'Севастополь', 'севастополь');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-59', 'Сумська область', 'сумська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-61', 'Тернопільська область', 'тернопільська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-63', 'Харківська область', 'харківська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-65', 'Херсонська область', 'херсонська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-68', 'Хмельницька область', 'хмельницька область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-71', 'Черкаська область', 'черкаська область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-77', 'Чернівецька область', 'чернівецька область');
INSERT INTO regions (country, code, name, name_key) VALUES ('UA', 'UA-74', 'Чернігівська область', 'чернігівська область');

INSERT INTO settings (key, value) VALUES ('language', 'uk');

-- Places added while working: a Russian region and two settlements.
INSERT INTO regions (country, name, name_key) VALUES ('RU', 'Ростовська область', 'ростовська область');
INSERT INTO settlements (region_id, name, name_key, kind) VALUES
  ((SELECT id FROM regions WHERE code = 'UA-32'), 'Гостомель', 'гостомель', 'town'),
  ((SELECT id FROM regions WHERE name = 'Ростовська область'), 'Таганрог', 'таганрог', 'city');

-- Full places.
INSERT INTO cases (
  code, name_ua, name_ru, name_lat, birth_date, sex, profession_before, citizenship,
  health, detention_date, place, circumstances, location, status, criminal_case,
  contact_name, contact_relation, contact_phone, has_captivity_doc, has_consent_doc,
  data_updated_on, notes, created_at, detention_country, detention_region_id,
  detention_settlement_id, location_country, location_region_id, location_settlement_id
) VALUES (
  'CB-2026-0001', 'Петренко Іван Петрович', 'Петренко Иван Петрович', 'Petrenko Ivan',
  '1985-04-12', 'male', 'Механік', 'Україна', 'Без особливостей', '2022-03-10', '',
  'Затриманий на блокпосту', 'СІЗО-2', 'held', 'yes', 'Петренко Ольга', 'wife',
  '+380501234567', 1, 1, '2026-11-30', 'Тестова справа', '2026-12-01T10:00:00.000Z',
  'UA', (SELECT id FROM regions WHERE code = 'UA-32'),
  (SELECT id FROM settlements WHERE name = 'Гостомель'),
  'RU', (SELECT id FROM regions WHERE name = 'Ростовська область'),
  (SELECT id FROM settlements WHERE name = 'Таганрог')
);

-- Only a region, and the settlement typed before 0.3.0.
INSERT INTO cases (
  code, name_ua, birth_date, sex, place, status, criminal_case, contact_relation,
  data_updated_on, created_at, detention_country, detention_region_id
) VALUES (
  'CB-2026-0002', 'Коваленко Марія Іванівна', '1990-02-02', 'female', 'Буча', 'missing',
  'unknown', 'other', '2026-12-15', '2026-12-15T09:00:00.000Z', 'UA',
  (SELECT id FROM regions WHERE code = 'UA-32')
);

PRAGMA user_version = 4;
