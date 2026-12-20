import type { Translation } from './en'

const uk: Translation = {
  app: {
    title: 'CaseBridge — Реєстр справ',
    tagline: 'Реєстр незаконно затриманих'
  },
  nav: {
    work: 'Робота',
    overview: 'Огляд',
    registry: 'Реєстр осіб',
    newCase: 'Нова справа',
    contacts: 'Контактні особи',
    documents: 'Документи',
    extracts: 'Витяги з КШ',
    consents: 'Згоди на обробку ПД',
    appeals: 'Звернення до організацій',
    courts: 'Суди та вироки',
    analytics: 'Аналітика',
    reports: 'Звіти',
    settings: 'Налаштування'
  },
  overview: {
    subtitle: 'Стан реєстру на {{date}}',
    openRegistry: 'Відкрити реєстр',
    statuses: {
      title: 'Статуси справ',
      total: 'усього справ',
      held: 'Утримуються',
      missing: 'Зниклі безвісти',
      check: 'На перевірці',
      free: 'Звільнені'
    },
    docs: {
      title: 'Документи',
      subtitle: 'Частка справ, де документ уже є',
      extract: 'Витяг з КШ',
      consent: 'Згода на обробку ПД',
      ofTotal: '{{count}} з {{total}}'
    },
    attention: {
      title: 'Потребують уваги',
      subtitle: 'Відкриті справи без документів, на перевірці або із застарілими даними',
      none: 'Усі відкриті справи в порядку.',
      more: 'І ще {{count}} у реєстрі',
      reasons: {
        stale: 'Не оновлювались {{days}} дн.',
        review: 'На перевірці',
        noExtract: 'Немає витягу КШ',
        noConsent: 'Немає згоди'
      }
    },
    freshness: {
      title: 'Свіжість даних',
      subtitle: 'Коли востаннє оновлювали дані справи',
      fresh: 'До 30 днів',
      aging: '30–120 днів',
      stale: 'Понад 120 днів'
    },
    years: {
      title: 'Затримання за роками',
      withoutDate: 'Без дати: {{count}}',
      empty: 'Дат затримання ще немає'
    },
    places: {
      title: 'Населені пункти',
      empty: 'Населені пункти ще не вказано'
    },
    recent: {
      title: 'Нещодавно оновлені'
    },
    empty: {
      title: 'Почнімо роботу',
      text: 'Тут буде стан реєстру: статуси, документи та свіжість даних. Додайте першу справу, щоб почати.',
      action: 'Додати першу справу'
    }
  },
  page: {
    title: 'Реєстр осіб',
    subtitle: 'Незаконно затримані та зниклі безвісти',
    export: 'Експорт',
    exportTodo: 'Експорт ще не реалізовано',
    newCase: 'Нова справа'
  },
  stats: {
    total: 'Усього справ',
    held: 'Утримуються',
    missing: 'Зниклі безвісти',
    free: 'Звільнені'
  },
  status: {
    held: 'Підтверджено полон',
    missing: 'Зник безвісти',
    check: 'На перевірці',
    free: 'Звільнено'
  },
  statusLong: {
    missing: 'Зник безвісти за особливих обставин'
  },
  filters: {
    search: 'Пошук за ПІБ, кодом, населеним пунктом, місцем утримання…',
    all: 'Усі',
    held: 'Утримується',
    missing: 'Зник безвісти',
    check: 'На перевірці',
    free: 'Звільнено',
    sexAll: 'Стать: усі',
    table: 'Таблиця',
    cards: 'Картки',
    empty: 'Нічого не знайдено. Спробуйте змінити запит або фільтри.',
    noCases: 'Справ ще немає. Додайте першу через «Нова справа».',
    shown: 'Показано {{shown}} з {{total}}'
  },
  columns: {
    person: 'Особа',
    detention: 'Затримання',
    place: 'Населений пункт',
    location: 'Ймовірне місце утримання',
    status: 'Статус у КШ',
    updated: 'Актуалізація'
  },
  sex: {
    male: 'Чоловіча',
    female: 'Жіноча',
    maleShort: 'Ч',
    femaleShort: 'Ж'
  },
  crim: {
    yes: 'Так',
    no: 'Ні',
    unknown: 'Невідомо'
  },
  relation: {
    mother: 'Мати',
    father: 'Батько',
    wife: 'Дружина',
    husband: 'Чоловік',
    son: 'Син',
    daughter: 'Донька',
    sibling: 'Брат / сестра',
    other: 'Інше'
  },
  common: {
    age: '{{age}} р.',
    releasedOn: 'Звільнено {{date}}',
    close: 'Закрити'
  },
  card: {
    ageSex: 'Вік / стать',
    detention: 'Затримання',
    place: 'Нас. пункт',
    contact: 'Контакт'
  },
  fields: {
    code: 'Код',
    nameUa: 'ПІБ (українською)',
    nameRu: 'ПІБ (російською)',
    nameLat: 'ПІ (латинською транслітерацією)',
    dob: 'Дата народження',
    age: 'Вік',
    sex: 'Стать',
    citizenship: 'Громадянство',
    citizenship2: 'Друге громадянство (за наявності)',
    professionBefore: 'Професія до полону',
    health: "Стан здоров'я",
    photo: 'Фото',
    detentionDate: 'Дата затримання / зникнення',
    place: 'Населений пункт',
    circumstances: 'Обставини затримання / зникнення',
    location: 'Ймовірне місце утримання',
    asOf: 'Станом на',
    source: 'Джерело інформації',
    status: 'Статус у КШ',
    crim: 'Кримінальне провадження в Україні',
    court: 'Суди або вироки в РФ',
    org: 'Звернення до міжнародних / правозахисних організацій та відповіді',
    contactName: 'ПІБ',
    contactFullName: 'ПІБ контактної особи',
    relation: 'Спорідненість',
    phone: 'Номер телефону',
    releaseDate: 'Дата звільнення',
    releaseCircumstances: 'Обставини звільнення',
    updated: 'Дата актуалізації даних',
    docKSh: 'Документ про полон (витяг з КШ)',
    docPD: 'Згода на обробку персональних даних',
    notes: 'Примітки'
  },
  drawer: {
    edit: 'Редагувати',
    delete: 'Видалити справу',
    deleteTitle: 'Видалити справу?',
    deleteText: '«{{name}}» ({{code}}) буде остаточно видалено з реєстру. Це не можна скасувати.',
    deleteConfirm: 'Видалити',
    deleted: '✓ Справу видалено',
    tabs: {
      card: 'Картка справи',
      docs: 'Документи',
      history: 'Примітки та історія'
    },
    sections: {
      person: 'Особа',
      detention: 'Затримання',
      custody: 'Утримання та статус',
      contact: 'Контактна особа',
      release: 'Звільнення'
    },
    docs: {
      kshSource: 'Координаційний штаб',
      pdSource: 'Підписана контактною особою',
      uploaded: 'Завантажено',
      missing: 'Відсутній'
    },
    history: {
      updated: 'Дані актуалізовано',
      updatedText: 'Оновлено інформацію про місце утримання',
      created: 'Справу створено',
      createdTextWithRelation: 'Звернення від контактної особи ({{relation}})'
    }
  },
  form: {
    title: 'Нова справа',
    editTitle: 'Редагування справи',
    subtitle: "Заповніть відомості про особу. Обов'язкові поля позначено *",
    steps: {
      person: 'Особа',
      detention: 'Затримання',
      custody: 'Утримання та статус',
      contact: 'Контактна особа',
      release: 'Звільнення',
      documents: 'Документи'
    },
    placeholders: {
      code: 'CB-2026-0000',
      nameUa: "Прізвище Ім'я По батькові",
      citizenship: 'Україна',
      org: 'МКЧХ — дата, відповідь…',
      phone: '+380'
    },
    upload: {
      photoHint: 'Перетягніть фото сюди або',
      photoAction: 'оберіть файл · JPG, PNG до 10 МБ',
      docHint: 'PDF / скан',
      consentHint: 'Підписаний документ',
      action: 'завантажити',
      onFile: 'Документ є'
    },
    cancel: 'Скасувати',
    next: 'Далі →',
    save: 'Зберегти справу',
    saveChanges: 'Зберегти зміни',
    defaultCitizenship: 'Україна',
    errors: {
      required: 'Заповніть поле «{{field}}»',
      duplicate: 'Справа з кодом {{code}} вже існує',
      saveFailed: 'Не вдалося зберегти справу. Перевірте введені дані.'
    },
    saved: '✓ Справу збережено',
    updated: '✓ Зміни збережено',
    notFound: 'Цієї справи вже немає. Відкрийте реєстр заново.'
  },
  settings: {
    title: 'Налаштування',
    subtitle: 'Інтерфейс і програма',
    language: {
      title: 'Мова інтерфейсу',
      hint: 'Інтерфейс перемикається одразу, вибір зберігається.',
      changed: 'Мову змінено',
      restartHint: 'Поля дат перейдуть на нову мову після перезапуску.',
      restart: 'Перезапустити зараз'
    },
    about: {
      title: 'Про CaseBridge'
    }
  },
  updates: {
    version: 'Версія {{version}}',
    check: 'Перевірити оновлення',
    checking: 'Перевірка оновлень…',
    upToDate: 'У вас остання версія',
    downloading: 'Завантаження версії {{version}}… {{percent}}%',
    readyTitle: 'Доступне оновлення',
    readyText: 'Версія {{version}} готова до встановлення.',
    install: 'Перезапустити й оновити',
    error: 'Не вдалося перевірити оновлення'
  }
}

export default uk
