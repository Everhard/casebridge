import type { DatabaseSync } from 'node:sqlite'

/**
 * Places become directories: regions of a country and settlements in a region. A case
 * refers to them for the place of disappearance and for the place of detention facility.
 * The free-text `place` column stays: it keeps what was typed before this version.
 */

// Ukraine's regions with ISO 3166-2 codes. The app shows translated names for them.
const UKRAINE_REGIONS: [code: string, name: string][] = [
  ['UA-43', 'Автономна Республіка Крим'],
  ['UA-05', 'Вінницька область'],
  ['UA-07', 'Волинська область'],
  ['UA-12', 'Дніпропетровська область'],
  ['UA-14', 'Донецька область'],
  ['UA-18', 'Житомирська область'],
  ['UA-21', 'Закарпатська область'],
  ['UA-23', 'Запорізька область'],
  ['UA-26', 'Івано-Франківська область'],
  ['UA-30', 'Київ'],
  ['UA-32', 'Київська область'],
  ['UA-35', 'Кіровоградська область'],
  ['UA-09', 'Луганська область'],
  ['UA-46', 'Львівська область'],
  ['UA-48', 'Миколаївська область'],
  ['UA-51', 'Одеська область'],
  ['UA-53', 'Полтавська область'],
  ['UA-56', 'Рівненська область'],
  ['UA-40', 'Севастополь'],
  ['UA-59', 'Сумська область'],
  ['UA-61', 'Тернопільська область'],
  ['UA-63', 'Харківська область'],
  ['UA-65', 'Херсонська область'],
  ['UA-68', 'Хмельницька область'],
  ['UA-71', 'Черкаська область'],
  ['UA-77', 'Чернівецька область'],
  ['UA-74', 'Чернігівська область']
]

export function up(db: DatabaseSync): void {
  db.exec(`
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
  `)

  const insert = db.prepare(
    "INSERT INTO regions (country, code, name, name_key) VALUES ('UA', ?, ?, ?)"
  )
  for (const [code, name] of UKRAINE_REGIONS) {
    insert.run(code, name, name.toLocaleLowerCase('uk'))
  }
}
