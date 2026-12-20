const en = {
  app: {
    title: 'CaseBridge — Case registry',
    tagline: 'Registry of unlawfully detained persons'
  },
  nav: {
    work: 'Work',
    overview: 'Overview',
    registry: 'Registry',
    newCase: 'New case',
    contacts: 'Contact persons',
    documents: 'Documents',
    extracts: 'Coordination HQ extracts',
    consents: 'Data processing consents',
    appeals: 'Appeals to organisations',
    courts: 'Courts and sentences',
    analytics: 'Analytics',
    reports: 'Reports',
    settings: 'Settings'
  },
  overview: {
    subtitle: 'Registry at a glance on {{date}}',
    openRegistry: 'Open registry',
    statuses: {
      title: 'Case statuses',
      total: 'cases in total',
      held: 'Held in captivity',
      missing: 'Missing',
      check: 'Under review',
      free: 'Released'
    },
    docs: {
      title: 'Documents',
      subtitle: 'Share of cases with the document on file',
      extract: 'Coordination HQ extract',
      consent: 'Data processing consent',
      ofTotal: '{{count}} of {{total}}'
    },
    attention: {
      title: 'Needs attention',
      subtitle: 'Open cases with missing documents, under review or with outdated data',
      none: 'All open cases are in order.',
      more: 'And {{count}} more in the registry',
      reasons: {
        stale: 'Not updated for {{days}} d',
        review: 'Under review',
        noExtract: 'No HQ extract',
        noConsent: 'No consent'
      }
    },
    freshness: {
      title: 'Data freshness',
      subtitle: 'When the case data was last updated',
      fresh: 'Up to 30 days',
      aging: '30–120 days',
      stale: 'Over 120 days'
    },
    years: {
      title: 'Detentions by year',
      withoutDate: 'Without a date: {{count}}',
      empty: 'No detention dates yet'
    },
    places: {
      title: 'Places of disappearance',
      byRegion: 'Regions',
      bySettlement: 'Settlements',
      empty: 'No places chosen yet'
    },
    recent: {
      title: 'Recently updated'
    },
    empty: {
      title: 'Let’s get started',
      text: 'This page will show the state of the registry: statuses, documents and how fresh the data is. Add the first case to begin.',
      action: 'Add the first case'
    }
  },
  page: {
    title: 'Registry',
    subtitle: 'Unlawfully detained and missing persons',
    export: 'Export',
    exportTodo: 'Export is not implemented yet',
    newCase: 'New case'
  },
  stats: {
    total: 'Total cases',
    held: 'Held in captivity',
    missing: 'Missing',
    free: 'Released'
  },
  status: {
    held: 'Captivity confirmed',
    missing: 'Missing',
    check: 'Under review',
    free: 'Released'
  },
  statusLong: {
    missing: 'Missing under special circumstances'
  },
  filters: {
    search: 'Search by name, code, settlement, place of detention…',
    all: 'All',
    held: 'Held',
    missing: 'Missing',
    check: 'Under review',
    free: 'Released',
    sexAll: 'Sex: all',
    table: 'Table',
    cards: 'Cards',
    empty: 'Nothing found. Try changing the search or filters.',
    noCases: 'No cases yet. Add the first one with “New case”.',
    shown: 'Showing {{shown}} of {{total}}'
  },
  columns: {
    person: 'Person',
    detention: 'Detention',
    place: 'Settlement',
    location: 'Probable place of detention',
    status: 'Coordination HQ status',
    updated: 'Updated'
  },
  sex: {
    male: 'Male',
    female: 'Female',
    maleShort: 'M',
    femaleShort: 'F'
  },
  crim: {
    yes: 'Yes',
    no: 'No',
    unknown: 'Unknown'
  },
  relation: {
    mother: 'Mother',
    father: 'Father',
    wife: 'Wife',
    husband: 'Husband',
    son: 'Son',
    daughter: 'Daughter',
    sibling: 'Brother / sister',
    other: 'Other'
  },
  common: {
    age: '{{age}} y.o.',
    releasedOn: 'Released {{date}}',
    close: 'Close'
  },
  places: {
    country: 'Country',
    region: 'Region',
    settlement: 'Settlement',
    kind: 'Type of settlement',
    detention: 'Place of detention / disappearance',
    location: 'Where the place of detention is',
    search: 'Start typing…',
    add: 'Add “{{name}}”',
    isNew: 'new',
    noMatches: 'Nothing found',
    pickRegionFirst: 'Choose a region first',
    pickCountryFirst: 'Choose a country first',
    clear: 'Clear',
    previously: 'Previously entered: {{text}}. Choose the settlement from the list.',
    kinds: {
      city: 'City',
      town: 'Town',
      village: 'Village'
    },
    kindPrefix: {
      city: '',
      town: '',
      village: ''
    },
    regions: {
      'UA-43': 'Autonomous Republic of Crimea',
      'UA-05': 'Vinnytsia Oblast',
      'UA-07': 'Volyn Oblast',
      'UA-12': 'Dnipropetrovsk Oblast',
      'UA-14': 'Donetsk Oblast',
      'UA-18': 'Zhytomyr Oblast',
      'UA-21': 'Zakarpattia Oblast',
      'UA-23': 'Zaporizhzhia Oblast',
      'UA-26': 'Ivano-Frankivsk Oblast',
      'UA-30': 'Kyiv',
      'UA-32': 'Kyiv Oblast',
      'UA-35': 'Kirovohrad Oblast',
      'UA-09': 'Luhansk Oblast',
      'UA-46': 'Lviv Oblast',
      'UA-48': 'Mykolaiv Oblast',
      'UA-51': 'Odesa Oblast',
      'UA-53': 'Poltava Oblast',
      'UA-56': 'Rivne Oblast',
      'UA-40': 'Sevastopol',
      'UA-59': 'Sumy Oblast',
      'UA-61': 'Ternopil Oblast',
      'UA-63': 'Kharkiv Oblast',
      'UA-65': 'Kherson Oblast',
      'UA-68': 'Khmelnytskyi Oblast',
      'UA-71': 'Cherkasy Oblast',
      'UA-77': 'Chernivtsi Oblast',
      'UA-74': 'Chernihiv Oblast'
    }
  },
  card: {
    ageSex: 'Age / sex',
    detention: 'Detention',
    place: 'Settlement',
    contact: 'Contact'
  },
  fields: {
    code: 'Code',
    nameUa: 'Full name (Ukrainian)',
    nameRu: 'Full name (Russian)',
    nameLat: 'Name (Latin transliteration)',
    dob: 'Date of birth',
    age: 'Age',
    sex: 'Sex',
    citizenship: 'Citizenship',
    citizenship2: 'Second citizenship (if any)',
    professionBefore: 'Profession before captivity',
    health: 'Health condition',
    photo: 'Photo',
    detentionDate: 'Date of detention / disappearance',
    place: 'Settlement',
    circumstances: 'Circumstances of detention / disappearance',
    location: 'Probable place of detention',
    locationPlace: 'Location',
    asOf: 'As of',
    source: 'Source of information',
    status: 'Coordination HQ status',
    crim: 'Criminal proceedings in Ukraine',
    court: 'Courts or sentences in Russia',
    org: 'Appeals to international / human rights organisations and responses',
    contactName: 'Full name',
    contactFullName: 'Contact person full name',
    relation: 'Relationship',
    phone: 'Phone number',
    releaseDate: 'Release date',
    releaseCircumstances: 'Circumstances of release',
    updated: 'Data updated on',
    docKSh: 'Captivity document (Coordination HQ extract)',
    docPD: 'Consent to personal data processing',
    notes: 'Notes'
  },
  drawer: {
    edit: 'Edit',
    delete: 'Delete case',
    deleteTitle: 'Delete this case?',
    deleteText:
      '“{{name}}” ({{code}}) will be removed from the registry permanently. This cannot be undone.',
    deleteConfirm: 'Delete',
    deleted: '✓ Case deleted',
    tabs: {
      card: 'Case card',
      docs: 'Documents',
      history: 'Notes and history'
    },
    sections: {
      person: 'Person',
      detention: 'Detention',
      custody: 'Detention and status',
      contact: 'Contact person',
      release: 'Release'
    },
    docs: {
      kshSource: 'Coordination Headquarters',
      pdSource: 'Signed by the contact person',
      uploaded: 'Uploaded',
      missing: 'Missing'
    },
    history: {
      updated: 'Data updated',
      updatedText: 'Information about the place of detention was updated',
      created: 'Case created',
      createdTextWithRelation: 'Request from the contact person ({{relation}})'
    }
  },
  form: {
    title: 'New case',
    editTitle: 'Edit case',
    subtitle: 'Fill in the details about the person. Required fields are marked with *',
    steps: {
      person: 'Person',
      detention: 'Detention',
      custody: 'Detention and status',
      contact: 'Contact person',
      release: 'Release',
      documents: 'Documents'
    },
    placeholders: {
      code: 'CB-2026-0000',
      nameUa: 'Surname Name Patronymic',
      citizenship: 'Ukraine',
      org: 'ICRC — date, response…',
      phone: '+380'
    },
    upload: {
      photoHint: 'Drag a photo here or',
      photoAction: 'choose a file · JPG, PNG up to 10 MB',
      docHint: 'PDF / scan',
      consentHint: 'Signed document',
      action: 'upload',
      onFile: 'Document on file'
    },
    cancel: 'Cancel',
    next: 'Next →',
    save: 'Save case',
    saveChanges: 'Save changes',
    defaultCitizenship: 'Ukraine',
    errors: {
      required: 'Fill in the “{{field}}” field',
      duplicate: 'A case with code {{code}} already exists',
      saveFailed: 'Could not save the case. Check the entered data.'
    },
    saved: '✓ Case saved',
    updated: '✓ Changes saved',
    notFound: 'This case no longer exists. Reopen the registry.'
  },
  settings: {
    title: 'Settings',
    subtitle: 'Interface and application',
    language: {
      title: 'Interface language',
      hint: 'The interface switches immediately and the choice is saved.',
      changed: 'Language changed',
      restartHint: 'Date fields will use the new language after a restart.',
      restart: 'Restart now'
    },
    data: {
      title: 'Data folder',
      hint: 'The registry database and its backup copies are kept in this folder.',
      open: 'Open folder',
      openFailed: 'Could not open the folder'
    },
    about: {
      title: 'About CaseBridge'
    }
  },
  updates: {
    version: 'Version {{version}}',
    check: 'Check for updates',
    checking: 'Checking for updates…',
    upToDate: 'You have the latest version',
    downloading: 'Downloading version {{version}}… {{percent}}%',
    readyTitle: 'Update available',
    readyText: 'Version {{version}} is ready to install.',
    install: 'Restart and update',
    error: 'Could not check for updates'
  }
}

export default en

type DeepStrings<T> = { [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> }

/** Shape every locale must match. */
export type Translation = DeepStrings<typeof en>
