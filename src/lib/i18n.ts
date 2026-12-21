import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { UZ_MONTHS, UZ_WEEKDAYS } from './format';
import { PAGE_ENTRIES, categoryDescKey, categoryTextKey, pageEntry, type PageKey } from './i18n-pages';

/**
 * Guest-facing translation layer.
 *
 * Uzbek is the source language; Russian and English follow the same key list, so
 * a missing key is a type error rather than an empty label. Host-written text
 * (names, message, venue) is never translated — only the studio's own labels.
 */

export type Language = 'uz' | 'ru' | 'en';

export const LANGUAGES: { code: Language; label: string; short: string; locale: string }[] = [
  { code: 'uz', label: 'O‘zbekcha', short: 'UZ', locale: 'uz-UZ' },
  { code: 'ru', label: 'Русский', short: 'RU', locale: 'ru-RU' },
  { code: 'en', label: 'English', short: 'EN', locale: 'en-GB' },
];

const STORAGE_KEY = 'taklifnoma.language';

type Dict = {
  invitation: string;
  introKicker: string;
  introOpen: string;
  introHint: string;
  dear: string;
  hostsFrom: string;
  hostsSecond: string;
  date: string;
  ceremony: string;
  reception: string;
  dressCode: string;
  addToCalendar: string;
  dayProgram: string;
  schedule: string;
  step: string;
  place: string;
  venue: string;
  copyAddress: string;
  copied: string;
  mapHint: string;
  gift: string;
  giftInstead: string;
  recipient: string;
  cardNumber: string;
  copyNumber: string;
  rsvpThanks: string;
  rsvpTitle: string;
  rsvpLede: string;
  rsvpPreviewNote: string;
  scrollHint: string;
  galleryPhoto: string;
  openPhoto: string;
  closePhoto: string;
  prevPhoto: string;
  nextPhoto: string;
  share: string;
  musicOn: string;
  musicOff: string;
  musicPlaying: string;
  venueTbd: string;
  shareCopied: string;
  shareFailed: string;
  shareText: string;
  language: string;
  madeWith: string;
  notFoundTitle: string;
  notFoundText: string;
  draftNotice: string;
  rsvpGuestLabel: string;
  rsvpName: string;
  rsvpNamePlaceholder: string;
  rsvpAttendance: string;
  rsvpYes: string;
  rsvpYesNote: string;
  rsvpMaybe: string;
  rsvpMaybeNote: string;
  rsvpNo: string;
  rsvpNoNote: string;
  rsvpSeats: string;
  rsvpNote: string;
  rsvpNoteField: string;
  rsvpNoteOptional: string;
  rsvpPrivacy: string;
  rsvpPeople: string;
  rsvpNotePlaceholder: string;
  rsvpSend: string;
  rsvpSending: string;
  rsvpEdit: string;
  rsvpSaved: string;
  rsvpSavedYes: string;
  rsvpSavedMaybe: string;
  rsvpSavedNo: string;
  rsvpSavedYesNote: string;
  rsvpSavedMaybeNote: string;
  rsvpSavedNoNote: string;
  rsvpNameError: string;
  rsvpSeatsError: string;
  rsvpSendError: string;
  errorNetwork: string;
  errorLoad: string;
  backHome: string;
};

const UZ: Dict = {
  invitation: 'Taklif',
  introKicker: 'Sizga taklifnoma keldi',
  introOpen: 'Taklifnomani ochish',
  introHint: 'Tugmani bosing — taklifnoma ochiladi',
  dear: 'Hurmatli',
  hostsFrom: 'Bir tomondan',
  hostsSecond: 'Ikkinchi tomondan',
  date: 'Sana',
  ceremony: 'Marosim',
  reception: 'Ziyofat',
  dressCode: 'Kiyim uslubi',
  addToCalendar: 'Kalendarga qo‘shish',
  dayProgram: 'Kecha dasturi',
  schedule: 'Kun tartibi',
  step: 'Bosqich',
  place: 'Manzil',
  venue: 'To‘y manzili',
  copyAddress: 'Manzilni nusxalash',
  copied: 'Nusxalandi',
  mapHint:
    'Havolalar qurilmangizdagi xarita ilovasida ochiladi. Avtomobil uchun to‘yxona avtoturargohidan foydalaning.',
  gift: 'To‘yona',
  giftInstead: 'Sovg‘a o‘rniga',
  recipient: 'Qabul qiluvchi',
  cardNumber: 'Karta raqami',
  copyNumber: 'Raqamni nusxalash',
  rsvpThanks: 'RSVP',
  rsvpTitle: 'Tashrifingizni tasdiqlang',
  rsvpLede:
    'Javobingiz mezbonlarga joy va dasturxonni rejalashda yordam beradi. Bir daqiqada hal qilinadi.',
  rsvpPreviewNote:
    'Bu faqat namuna. RSVP javoblari saqlanmaydi — o‘z taklifnomangizni yaratib, mehmonlar javobini sinab ko‘ring.',
  scrollHint: 'Pastga suring — taklifnoma ochiladi',
  galleryPhoto: 'Taklifnoma surati',
  openPhoto: 'suratni katta ko‘rish',
  closePhoto: 'Suratni yopish',
  prevPhoto: 'Oldingi surat',
  nextPhoto: 'Keyingi surat',
  share: 'Taklifnomani ulashish',
  musicOn: 'Musiqa qo‘yish',
  musicOff: 'Musiqani to‘xtatish',
  musicPlaying: 'Ijro etilmoqda',
  venueTbd: 'Manzil taklifnomada',
  shareCopied: 'Havola nusxalandi',
  shareFailed: 'Havolani nusxalab bo‘lmadi',
  shareText: 'Taklifnomani oching',
  language: 'Til',
  madeWith: 'orqali yaratilgan',
  notFoundTitle: 'Taklifnoma topilmadi',
  notFoundText:
    'Havola eskirgan yoki taklifnoma egasi uni o‘chirgan. Iltimos, muallif bilan bog‘laning.',
  draftNotice: 'Bu taklifnoma hali nashr etilmagan — ko‘rinish faqat sinov uchun.',
  rsvpGuestLabel: 'Mehmon ismi',
  rsvpName: 'Ismingiz',
  rsvpNamePlaceholder: 'Ism va familiya',
  rsvpAttendance: 'Qatnashish',
  rsvpYes: 'Albatta kelaman',
  rsvpYesNote: 'Joyingiz tayyorlanadi',
  rsvpMaybe: 'Hali aniq emas',
  rsvpMaybeNote: 'Keyinroq aniqlashtiraman',
  rsvpNo: 'Kela olmayman',
  rsvpNoNote: 'Yaxshi niyat bilan',
  rsvpSeats: 'Mehmonlar soni',
  rsvpNote: 'Mezbonlarga xabar (ixtiyoriy)',
  rsvpNoteField: 'Xabar',
  rsvpNoteOptional: 'ixtiyoriy',
  rsvpPrivacy: 'Javobingiz faqat taklifnoma egasiga ko‘rinadi. IP manzil saqlanmaydi.',
  rsvpPeople: 'kishi',
  rsvpNotePlaceholder: 'Masalan: kechikaman',
  rsvpSend: 'Javobni yuborish',
  rsvpSending: 'Yuborilmoqda…',
  rsvpEdit: 'Javobni o‘zgartirish',
  rsvpSaved: 'Javob saqlandi',
  rsvpSavedYes: 'Kutamiz, {name}!',
  rsvpSavedMaybe: 'Javobingiz qabul qilindi',
  rsvpSavedNo: 'Xabar berganingiz uchun rahmat',
  rsvpSavedYesNote: '{seats} kishi uchun joy ajratildi. Javobingiz taklifnoma egasiga ko‘rindi.',
  rsvpSavedMaybeNote: 'Aniqlashgach shu sahifada qayta yuborishingiz mumkin.',
  rsvpSavedNoNote: 'Sizni sog‘inch bilan eslaymiz.',
  rsvpNameError: 'Ismingizni kiriting.',
  rsvpSeatsError: 'Mehmonlar soni 1 dan 12 gacha bo‘lishi mumkin.',
  rsvpSendError: 'Javob yuborilmadi. Internetni tekshirib, qayta urinib ko‘ring.',
  errorNetwork: 'Serverga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.',
  errorLoad: 'Taklifnomani yuklab bo‘lmadi.',
  backHome: 'Studio haqida',
};

const RU: Dict = {
  invitation: 'Приглашение',
  introKicker: 'Вам пришло приглашение',
  introOpen: 'Открыть приглашение',
  introHint: 'Нажмите кнопку — приглашение откроется',
  dear: 'Дорогой(ая)',
  hostsFrom: 'Со стороны',
  hostsSecond: 'С другой стороны',
  date: 'Дата',
  ceremony: 'Церемония',
  reception: 'Банкет',
  dressCode: 'Дресс-код',
  addToCalendar: 'Добавить в календарь',
  dayProgram: 'Программа вечера',
  schedule: 'Расписание',
  step: 'Этап',
  place: 'Место',
  venue: 'Место торжества',
  copyAddress: 'Скопировать адрес',
  copied: 'Скопировано',
  mapHint: 'Ссылки откроются в приложении карт на вашем устройстве. Для автомобиля используйте парковку у зала.',
  gift: 'Подарок',
  giftInstead: 'Вместо подарка',
  recipient: 'Получатель',
  cardNumber: 'Номер карты',
  copyNumber: 'Скопировать номер',
  rsvpThanks: 'RSVP',
  rsvpTitle: 'Подтвердите участие',
  rsvpLede: 'Ваш ответ поможет хозяевам спланировать места и угощение. Это займёт минуту.',
  rsvpPreviewNote:
    'Это только образец. Ответы RSVP не сохраняются — создайте своё приглашение и проверьте ответы гостей.',
  scrollHint: 'Прокрутите вниз — приглашение откроется',
  galleryPhoto: 'Фотография приглашения',
  openPhoto: 'открыть фото',
  closePhoto: 'Закрыть фото',
  prevPhoto: 'Предыдущее фото',
  nextPhoto: 'Следующее фото',
  share: 'Поделиться приглашением',
  musicOn: 'Включить музыку',
  musicOff: 'Остановить музыку',
  musicPlaying: 'Играет',
  venueTbd: 'Место уточняется',
  shareCopied: 'Ссылка скопирована',
  shareFailed: 'Не удалось скопировать ссылку',
  shareText: 'Откройте приглашение',
  language: 'Язык',
  madeWith: 'создано в',
  notFoundTitle: 'Приглашение не найдено',
  notFoundText: 'Ссылка устарела или приглашение удалено. Пожалуйста, свяжитесь с автором.',
  draftNotice: 'Приглашение ещё не опубликовано — это предварительный просмотр.',
  rsvpGuestLabel: 'Имя гостя',
  rsvpName: 'Ваше имя',
  rsvpNamePlaceholder: 'Имя и фамилия',
  rsvpAttendance: 'Участие',
  rsvpYes: 'Обязательно приду',
  rsvpYesNote: 'Место будет подготовлено',
  rsvpMaybe: 'Пока не уверен(а)',
  rsvpMaybeNote: 'Уточню позже',
  rsvpNo: 'Не смогу прийти',
  rsvpNoNote: 'С наилучшими пожеланиями',
  rsvpSeats: 'Количество гостей',
  rsvpNote: 'Сообщение хозяевам (необязательно)',
  rsvpNoteField: 'Сообщение',
  rsvpNoteOptional: 'необязательно',
  rsvpPrivacy: 'Ваш ответ виден только хозяевам. IP-адрес не сохраняется.',
  rsvpPeople: 'гостей',
  rsvpNotePlaceholder: 'Например: немного опоздаю',
  rsvpSend: 'Отправить ответ',
  rsvpSending: 'Отправка…',
  rsvpEdit: 'Изменить ответ',
  rsvpSaved: 'Ответ сохранён',
  rsvpSavedYes: 'Ждём вас, {name}!',
  rsvpSavedMaybe: 'Ваш ответ принят',
  rsvpSavedNo: 'Спасибо, что сообщили',
  rsvpSavedYesNote: 'Подготовлено мест: {seats}. Ваш ответ виден хозяевам.',
  rsvpSavedMaybeNote: 'Вы можете отправить ответ снова на этой странице.',
  rsvpSavedNoNote: 'Мы будем помнить о вас.',
  rsvpNameError: 'Введите ваше имя.',
  rsvpSeatsError: 'Количество гостей — от 1 до 12.',
  rsvpSendError: 'Ответ не отправлен. Проверьте интернет и попробуйте снова.',
  errorNetwork: 'Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.',
  errorLoad: 'Не удалось загрузить приглашение.',
  backHome: 'О студии',
};

const EN: Dict = {
  invitation: 'Invitation',
  introKicker: 'You have an invitation',
  introOpen: 'Open the invitation',
  introHint: 'Press the button — the invitation opens',
  dear: 'Dear',
  hostsFrom: 'With',
  hostsSecond: 'And with',
  date: 'Date',
  ceremony: 'Ceremony',
  reception: 'Reception',
  dressCode: 'Dress code',
  addToCalendar: 'Add to calendar',
  dayProgram: 'Evening programme',
  schedule: 'Schedule',
  step: 'Step',
  place: 'Place',
  venue: 'The venue',
  copyAddress: 'Copy address',
  copied: 'Copied',
  mapHint: 'The links open in your device map app. By car, please use the venue car park.',
  gift: 'Gift',
  giftInstead: 'Instead of a gift',
  recipient: 'Recipient',
  cardNumber: 'Card number',
  copyNumber: 'Copy number',
  rsvpThanks: 'RSVP',
  rsvpTitle: 'Please confirm your visit',
  rsvpLede: 'Your answer helps the hosts plan seats and catering. It takes a minute.',
  rsvpPreviewNote:
    'This is a sample only. RSVP answers are not saved — create your own invitation to test guest replies.',
  scrollHint: 'Scroll down — the invitation opens',
  galleryPhoto: 'Invitation photo',
  openPhoto: 'open photo',
  closePhoto: 'Close photo',
  prevPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  share: 'Share the invitation',
  musicOn: 'Play music',
  musicOff: 'Stop music',
  musicPlaying: 'Playing',
  venueTbd: 'Venue to be announced',
  shareCopied: 'Link copied',
  shareFailed: 'Could not copy the link',
  shareText: 'Open the invitation',
  language: 'Language',
  madeWith: 'made with',
  notFoundTitle: 'Invitation not found',
  notFoundText: 'The link has expired or the invitation was removed. Please contact the author.',
  draftNotice: 'This invitation is not published yet — preview only.',
  rsvpGuestLabel: 'Guest name',
  rsvpName: 'Your name',
  rsvpNamePlaceholder: 'First and last name',
  rsvpAttendance: 'Attendance',
  rsvpYes: 'I will attend',
  rsvpYesNote: 'Your seat will be prepared',
  rsvpMaybe: 'Not sure yet',
  rsvpMaybeNote: 'I will confirm later',
  rsvpNo: 'I cannot attend',
  rsvpNoNote: 'With best wishes',
  rsvpSeats: 'Number of guests',
  rsvpNote: 'Message to the hosts (optional)',
  rsvpNoteField: 'Message',
  rsvpNoteOptional: 'optional',
  rsvpPrivacy: 'Your answer is visible to the hosts only. No IP address is stored.',
  rsvpPeople: 'guests',
  rsvpNotePlaceholder: 'For example: I may be late',
  rsvpSend: 'Send answer',
  rsvpSending: 'Sending…',
  rsvpEdit: 'Change answer',
  rsvpSaved: 'Answer saved',
  rsvpSavedYes: 'See you, {name}!',
  rsvpSavedMaybe: 'Your answer was received',
  rsvpSavedNo: 'Thank you for telling us',
  rsvpSavedYesNote: 'Seats prepared: {seats}. The hosts can see your answer.',
  rsvpSavedMaybeNote: 'You can send the answer again on this page.',
  rsvpSavedNoNote: 'We will keep you in our thoughts.',
  rsvpNameError: 'Please enter your name.',
  rsvpSeatsError: 'The number of guests must be between 1 and 12.',
  rsvpSendError: 'The answer was not sent. Check your connection and try again.',
  errorNetwork: 'Could not reach the server. Check your connection and try again.',
  errorLoad: 'The invitation could not be loaded.',
  backHome: 'About the studio',
};

export type TextKey = keyof Dict | PageKey;

const DICTIONARIES: Record<Language, Dict> = { uz: UZ, ru: RU, en: EN };

export function isLanguage(value: unknown): value is Language {
  return value === 'uz' || value === 'ru' || value === 'en';
}

function localeIndex(language: Language): 0 | 1 | 2 {
  return language === 'uz' ? 0 : language === 'ru' ? 1 : 2;
}

export function t(language: Language, key: TextKey): string {
  if (key in PAGE_ENTRIES) return pageEntry(key as PageKey)[localeIndex(language)];
  return DICTIONARIES[language][key as keyof Dict] ?? DICTIONARIES.uz[key as keyof Dict];
}

/** Fills `{name}`, `{seats}`, `{count}` and other placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** Localised category name (falls back to the catalogue's own name). */
export function categoryName(language: Language, id: string, fallback = ''): string {
  const key = categoryTextKey(id);
  return key ? t(language, key) : fallback;
}

/** Localised category description. */
export function categoryDescription(language: Language, id: string, fallback = ''): string {
  const key = categoryDescKey(id);
  return key ? t(language, key) : fallback;
}

export function readLanguage(): Language | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function detectLanguage(): Language {
  const stored = readLanguage();
  if (stored) return stored;
  // An invitation is written in the language of the hosts. Uzbek leads by
  // default; a guest can still switch to Russian or English in the footer.
  return 'uz';
}

export function storeLanguage(language: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
}

export function localeOf(language: Language): string {
  return LANGUAGES.find((item) => item.code === language)?.locale ?? 'uz-UZ';
}

/* -------------------------------------------------------------------------- */
/* Shared live language store                                                 */
/* -------------------------------------------------------------------------- */

let currentLanguage: Language | null = null;
const languageListeners = new Set<() => void>();
let storageBound = false;

function current(): Language {
  if (typeof window === 'undefined') return 'uz';
  if (!currentLanguage) currentLanguage = detectLanguage();
  return currentLanguage;
}

function emitLanguage(next: Language): void {
  currentLanguage = next;
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  languageListeners.forEach((listener) => listener());
}

/** Changes the language everywhere without remounting forms or losing input. */
export function setGlobalLanguage(next: Language): void {
  if (!isLanguage(next)) return;
  storeLanguage(next);
  if (next !== currentLanguage) emitLanguage(next);
  else if (typeof document !== 'undefined') document.documentElement.lang = next;
}

function subscribeLanguage(listener: () => void): () => void {
  languageListeners.add(listener);
  if (!storageBound && typeof window !== 'undefined') {
    storageBound = true;
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return;
      if (isLanguage(event.newValue)) emitLanguage(event.newValue);
    });
  }
  return () => {
    languageListeners.delete(listener);
  };
}

/** Long date in the guest's language. The ISO value itself is not translated. */
export function formatDate(iso: string, language: Language): string {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  // Some ICU builds render the Uzbek long month as "M02". The studio's own
  // month list is stable, so Uzbek is not left to the browser's locale data.
  if (language === 'uz') {
    return `${date.getDate()} ${UZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }
  return new Intl.DateTimeFormat(localeOf(language), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatWeekday(iso: string, language: Language): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  if (language === 'uz') return UZ_WEEKDAYS[date.getDay()];
  return new Intl.DateTimeFormat(localeOf(language), { weekday: 'long' }).format(date);
}

export function formatMonth(monthIndex: number, language: Language): string {
  if (language === 'uz') return UZ_MONTHS[monthIndex] ?? '';
  const date = new Date(2024, monthIndex, 1);
  return new Intl.DateTimeFormat(localeOf(language), { month: 'long' }).format(date);
}

/** React binding: persisted choice, shared React state and a live <html lang>. */
export function useLanguage() {
  const language = useSyncExternalStore(subscribeLanguage, current, () => 'uz' as Language);

  useEffect(() => {
    storeLanguage(language);
    if (document.documentElement.lang !== language) document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setGlobalLanguage(next);
  }, []);

  const tr = useCallback((key: TextKey) => t(language, key), [language]);

  return { language, setLanguage, tr };
}
