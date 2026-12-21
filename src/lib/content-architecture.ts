/**
 * Content Architecture for Digital Invitation Studio.
 *
 * Separates invitation content fields into logical groups.
 * Preserves compatibility with existing InvitationContent data.
 *
 * Fields grouped:
 * - Main title (eventTitle)
 * - Names (firstName, secondName)
 * - Event description (message)
 * - Family information (firstParents, secondParents)
 * - Date (dateISO)
 * - Time (timeText)
 * - Venue (venue)
 * - Address (address)
 * - Additional message (additionalMessage)
 * - RSVP text (rsvpText)
 * - Closing message (closing)
 */

export type ContentField =
  | 'eventTitle'
  | 'firstName'
  | 'secondName'
  | 'firstParents'
  | 'secondParents'
  | 'dateISO'
  | 'timeText'
  | 'venue'
  | 'address'
  | 'additionalMessage'
  | 'rsvpText'
  | 'closing';

export interface ContentFieldConfig {
  field: ContentField;
  label: string;
  type: 'text' | 'date' | 'time' | 'select' | 'textarea';
  required?: boolean;
  placeholder?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  description?: string;
}

export const CONTENT_FIELD_CONFIGS: Record<ContentField, ContentFieldConfig> = {
  'eventTitle': {
    field: 'eventTitle',
    label: 'Main title',
    type: 'text',
    required: true,
    placeholder: 'Misol: Nikoh toyi',
    maxLength: 100,
    description: 'Invitation main event title',
  },
  'firstName': {
    field: 'firstName',
    label: 'First name',
    type: 'text',
    required: true,
    placeholder: 'Misol: Aziza',
    maxLength: 50,
    description: 'Primary first name',
  },
  'secondName': {
    field: 'secondName',
    label: 'Second name',
    type: 'text',
    placeholder: 'Misol: Sardor',
    maxLength: 50,
    description: 'Secondary name (optional for some events)',
  },
  'firstParents': {
    field: 'firstParents',
    label: 'First parents',
    type: 'text',
    placeholder: 'Misol: Rahimovlar oilasi',
    maxLength: 80,
    description: 'Parents, shown in smaller typographic block',
  },
  'secondParents': {
    field: 'secondParents',
    label: 'Second parents',
    type: 'text',
    placeholder: 'Misol: Yusupovlar oilasi',
    maxLength: 80,
    description: 'Second parents (optional)',
  },
  'dateISO': {
    field: 'dateISO',
    label: 'Date',
    type: 'date',
    required: true,
    placeholder: 'YYYY-MM-DD',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
    description: 'ISO format date (YYYY-MM-DD)',
  },
  'timeText': {
    field: 'timeText',
    label: 'Time',
    type: 'time',
    required: true,
    placeholder: 'HH:mm',
    pattern: '^\\d{2}:\\d{2}$',
    description: 'Event time (HH:mm format)',
  },
  'venue': {
    field: 'venue',
    label: 'Venue',
    type: 'text',
    required: true,
    placeholder: 'Misol: «Navro‘z» to‘yxonasi',
    maxLength: 100,
    description: 'Main venue name',
  },
  'address': {
    field: 'address',
    label: 'Address',
    type: 'textarea',
    required: true,
    placeholder: 'Misol: Toshkent shahri, Amir Temur shoh ko‘chasi 12',
    maxLength: 200,
    description: 'Street address and location details',
  },
  'additionalMessage': {
    field: 'additionalMessage',
    label: 'Additional message',
    type: 'textarea',
    placeholder: 'Misol: Qanday ayollar oldi...',
    maxLength: 300,
    description: 'Optional extra message to guests',
  },
  'rsvpText': {
    field: 'rsvpText',
    label: 'RSVP text',
    type: 'text',
    placeholder: 'Misol: Tashrif buyurish',
    maxLength: 80,
    description: 'RSVP invitation text',
  },
  'closing': {
    field: 'closing',
    label: 'Closing message',
    type: 'text',
    placeholder: 'Misol: Xurmatli.',
    maxLength: 80,
    description: 'Closing words of the invitation',
  },
} as const;

/**
 * Category-specific content presets.
 * Every category has contextually appropriate wording.
 * Uzbek language only - no generic placeholder text.
 */
export const CONTENT_PRESETS = {
  nikoh: {
    eventTitle: 'Nikoh toyi',
    firstName: 'Aziza',
    secondName: 'Sardor',
    firstParents: "Rahimovlar oilasi",
    secondParents: 'Yusupovlar oilasi',
    dateISO: '2026-01-15',
    timeText: '18:00',
    venue: '"Navro" toyxonalisi',
    address: 'Toshkent shahri, Amir Temur shoh ko\'chasi 12',
    additionalMessage: '',
    rsvpText: 'Tashrif buyurish mumkin',
    closing: 'Xurmatliqum',
  },
  fotiha: {
    eventTitle: 'Fotiha toyi',
    firstName: 'Oilaviy',
    secondName: 'Rozi',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-02-20',
    timeText: '15:00',
    venue: 'Xodishehona',
    address: 'Tashkent, Mustaqillik sq. 1',
    additionalMessage: '',
    rsvpText: 'Qadim qilish kerak',
    closing: 'Gapdan xursand',
  },
  'qiz-uzatish': {
    eventTitle: 'Qiz uzatish',
    firstName: 'Gulchehra',
    secondName: '',
    firstParents: 'Ata va Xanim',
    secondParents: '',
    dateISO: '2026-03-10',
    timeText: '17:00',
    venue: '"Ruh" palata',
    address: 'Tashkent, Yamchun ko\'chasi 5',
    additionalMessage: 'Batafsil ma\'lumot uchun aloqa Qilish: +998 90 123 45 67',
    rsvpText: 'Qadim qilish mumkin',
    closing: 'Rahmat',
  },
  sunnat: {
    eventTitle: 'Sunnat toyi',
    firstName: 'O\'g\'lom',
    secondName: '',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-04-05',
    timeText: '14:00',
    venue: 'Mosque',
    address: 'Tashkent, Hazrat Imam sq.',
    additionalMessage: 'Qurbon namozi keyin to\'g\'rishtirish',
    rsvpText: 'Kelmak mumkin',
    closing: 'As-salamu alaykum',
  },
  beshik: {
    eventTitle: 'Beshik toi',
    firstName: 'Atalar',
    secondName: '',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-05-12',
    timeText: '16:00',
    venue: 'Uy, uyxona',
    address: 'Tashkent, Qo\'shrabot ko\'chasi 8',
    additionalMessage: 'Hamjamiyatga oshak hosil qilamiz',
    rsvpText: 'Qadim qilish mumkin',
    closing: 'Baxtli bo\'ling',
  },
  'tugilgan-kun': {
    eventTitle: 'Tug\'ilgan kun',
    firstName: '',
    secondName: "Ism",
    firstParents: 'Oyiningiz ha\'ga',
    secondParents: '',
    dateISO: '2026-06-20',
    timeText: '19:00',
    venue: 'Xudodagi uy',
    address: 'Tashkent, Yunusabad ko\'chasi 15',
    additionalMessage: 'To\'yga kelguncha kosinka keltirmang',
    rsvpText: 'Qadim qilish mumkin',
    closing: 'Baxtli kutalimiz',
  },
  yubiley: {
    eventTitle: 'Yubiley toyi',
    firstName: 'Ism',
    secondName: 'Familiya',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-07-25',
    timeText: '20:00',
    venue: 'Xududiy kongress center',
    address: 'Tashkent, Alisher navoi ko\'chasi 45',
    additionalMessage: 'Sizning do\'stlaringizni kutamiz',
    rsvpText: 'Kelmak mumkin',
    closing: 'Baxtli kutamiz',
  },
  bitiruv: {
    eventTitle: 'Bitiruv kechasi',
    firstName: '',
    secondName: "Ensan",
    firstParents: "Ota va xananing ismi",
    secondParents: '',
    dateISO: '2026-08-30',
    timeText: '18:00',
    venue: 'Oquv merosi',
    address: 'Tashkent, Mirzo Ulug\'bek ko\'chasi 20',
    additionalMessage: 'Do\'stlar va o\'qiltachilarimizni e\'lon qilamiz',
    rsvpText: 'Kelmak mumkin',
    closing: 'Yaxshi xuquq',
  },
  'nahor-oshi': {
    eventTitle: 'Nahor oshi',
    firstName: '',
    secondName: '',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-09-10',
    timeText: '21:00',
    venue: 'Xudodagi maxrif',
    address: 'Tashkent, Sayilash ko\'chasi 2',
    additionalMessage: 'Kelish uchun yo\'nalish: 71 234 56 78',
    rsvpText: 'Qadim qilish mumkin',
    closing: 'Xurmat bilan',
  },
  korporativ: {
    eventTitle: 'Korporativ kecha',
    firstName: 'Firma jamoasi',
    secondName: '',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-10-15',
    timeText: '19:00',
    venue: 'Kongress center',
    address: 'Tashkent, Mustaqillik sq. 2',
    additionalMessage: 'Dress code: Business casual',
    rsvpText: 'Kelmak mumkin',
    closing: 'Ishtirok etganlar uchun minnatdor',
  },
  boshqa: {
    eventTitle: 'Maxsus kun',
    firstName: '',
    secondName: '',
    firstParents: '',
    secondParents: '',
    dateISO: '2026-11-20',
    timeText: '17:00',
    venue: '',
    address: '',
    additionalMessage: 'Quyidagilar haqida ma\'lumot: ...',
    rsvpText: 'Kelmak mumkink',
    closing: 'Rahmat',
  },
} as const;

/**
 * Extract content from InvitationContent for a specific field.
 */
export function getContentField(content: Record<string, unknown>, field: ContentField): unknown {
  return content[field];
}

/**
 * Set content field value.
 */
export function setContentField(content: Record<string, unknown>, field: ContentField, value: unknown): Record<string, unknown> {
  return { ...content, [field]: value };
}

/**
 * Validate a single content field.
 */
export function validateField(value: string | unknown, config: ContentFieldConfig): { valid: boolean; error?: string } {
  if (value === undefined || value === null || value === '') {
    return config.required ? { valid: false, error: `${config.label} talab qilinayapti` } : { valid: true };
  }

  if (typeof value !== 'string') {
    return { valid: false, error: `${config.label} matn bo\'lishi kerak` };
  }

  if (config.maxLength && value.length > config.maxLength) {
    return { valid: false, error: `${config.label} max ${config.maxLength} belgidan iborat bo\'lishi kerak` };
  }

  if (config.minLength && value.length < config.minLength) {
    return { valid: false, error: `${config.label} kamida ${config.minLength} belgidan iborat bo\'lishi kerak` };
  }

  if (config.pattern && !new RegExp(config.pattern).test(value)) {
    return { valid: false, error: `${config.label} formati noto\'g\'ri` };
  }

  return { valid: true };
}
