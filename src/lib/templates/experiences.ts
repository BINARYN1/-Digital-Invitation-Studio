import type { Invitation, QuizConfig, QuizQuestion } from '../types';
import type { Language } from '../i18n';

/**
 * The "Vintage Television" story template.
 *
 * This one template is not a printed card: the guest is invited into a sepia
 * room, an old television switches on, four short questions are answered, and
 * the set finally shows the real invitation. The template id is the only flag
 * the rest of the app needs — the editor, the public page and the catalogue
 * preview all read it through the helpers below.
 */
export const VINTAGE_TV_TEMPLATE_ID = 'vintage-tv-story';

export function isVintageTvId(templateId: string | undefined | null): boolean {
  return templateId === VINTAGE_TV_TEMPLATE_ID;
}

export function usesVintageTvExperience(invitation: Pick<Invitation, 'templateId'>): boolean {
  return isVintageTvId(invitation.templateId);
}

/** Four questions ship with the template; the host can rewrite every line. */
export function defaultQuiz(): QuizConfig {
  return {
    enabled: true,
    intro:
      'Bizga bir daqiqa vaqtingizni bering. To‘rtta kichik savol — shundan so‘ng taklifnoma ekranda jonlanadi.',
    questions: [
      {
        id: 'q_when',
        text: 'Sizni qaysi kunda ko‘rishni orzu qilamiz?',
        options: ['Yozning iliq kunida', 'Bahorning gullagan chog‘ida', 'Kuzning oltin kunida', 'Qishning sokin kechasi'],
      },
      {
        id: 'q_music',
        text: 'Kechqurun qanday musiqa yangrasin?',
        options: ['Yumshoq skripka', 'Eski jaz', 'Jonli fortepiano', 'Sokin tabiat ovozi'],
      },
      {
        id: 'q_table',
        text: 'Dasturxonda nimani ko‘rishni xohlaysiz?',
        options: ['An’anaviy o‘zbek taomlari', 'Yengil fransuz taomlari', 'Sharq shirinliklari', 'Meva va sharbatlar'],
      },
      {
        id: 'q_wish',
        text: 'Bizga qanday tilak bildirasiz?',
        options: ['Baxt va tinchlik', 'Uzoq umr va sog‘liq', 'Katta oila va quvonch', 'Sevgi va sadoqat'],
      },
    ],
    resultTitle: 'Rahmat — endi taklifnomamizni ko‘ring',
    resultNote: 'Javoblaringiz bu kechaning kayfiyatini yanada iliq qildi.',
  };
}

const FALLBACK_TEXT = 'Savol';

/**
 * A stored quiz is repaired, never trusted blindly: missing questions are
 * filled from the default set, empty options are dropped, and a question with
 * no options at all is replaced. An invitation created before this template
 * existed therefore still opens to a working questionnaire.
 */
export function resolveQuiz(content: { quiz?: QuizConfig }): QuizConfig {
  const base = defaultQuiz();
  const stored = content.quiz;
  if (!stored) return base;

  const questions: QuizQuestion[] = base.questions.map((fallback, index) => {
    const candidate = stored.questions?.[index];
    if (!candidate) return fallback;
    const options = (candidate.options ?? [])
      .map((option) => option.trim())
      .filter(Boolean)
      .slice(0, 4);
    return {
      id: candidate.id || fallback.id,
      text: candidate.text?.trim() || `${FALLBACK_TEXT} ${index + 1}`,
      options: options.length >= 2 ? options : fallback.options,
    };
  });

  return {
    enabled: stored.enabled !== false,
    intro: stored.intro?.trim() ? stored.intro : base.intro,
    questions,
    resultTitle: stored.resultTitle?.trim() ? stored.resultTitle : base.resultTitle,
    resultNote: stored.resultNote?.trim() ? stored.resultNote : base.resultNote,
  };
}

/** Labels of the interactive flow, kept short enough for a phone screen. */
const TV_COPY_BY_LANGUAGE = {
  uz: {
    kicker: 'Kino kechasi',
    start: 'Ekranni yoqish',
    skip: 'O‘tkazib yuborish',
    skipToInvitation: 'Taklifnomaga o‘tish',
    back: 'Orqaga',
    next: 'Keyingi savol',
    question: 'Savol',
    of: '/',
    replay: 'Qaytadan boshlash',
    rsvp: 'Javob berish',
    place: 'Manzil',
    openMap: 'Xaritadan ko‘rish',
    details: 'Taklifnoma',
    screenOn: 'Ekranni yoqish',
    nameFallback: 'Ism',
    and: 'va',
    musicOn: 'Musiqa qo‘yish',
    musicOff: 'Musiqa to‘xtatish',
    share: 'Ulashish',
    salutation: 'Hurmatli {name},',
    ceremony: 'Marosim',
    reception: 'Ziyofat',
    brand: 'Taklifnoma',
    close: 'Yopish',
  },
  ru: {
    kicker: 'Киновечер',
    start: 'Включить экран',
    skip: 'Пропустить',
    skipToInvitation: 'Перейти к приглашению',
    back: 'Назад',
    next: 'Следующий вопрос',
    question: 'Вопрос',
    of: 'из',
    replay: 'Начать заново',
    rsvp: 'Ответить',
    place: 'Место',
    openMap: 'Открыть карту',
    details: 'Приглашение',
    screenOn: 'Включить экран',
    nameFallback: 'Имя',
    and: 'и',
    musicOn: 'Включить музыку',
    musicOff: 'Остановить музыку',
    share: 'Поделиться',
    salutation: 'Уважаемый(ая) {name},',
    ceremony: 'Церемония',
    reception: 'Приём',
    brand: 'Приглашение',
    close: 'Закрыть',
  },
  en: {
    kicker: 'Movie night',
    start: 'Switch on the screen',
    skip: 'Skip',
    skipToInvitation: 'Go to invitation',
    back: 'Back',
    next: 'Next question',
    question: 'Question',
    of: 'of',
    replay: 'Start again',
    rsvp: 'Respond',
    place: 'Venue',
    openMap: 'Open in maps',
    details: 'Invitation',
    screenOn: 'Switch on the screen',
    nameFallback: 'Name',
    and: 'and',
    musicOn: 'Play music',
    musicOff: 'Stop music',
    share: 'Share',
    salutation: 'Dear {name},',
    ceremony: 'Ceremony',
    reception: 'Reception',
    brand: 'Invitation',
    close: 'Close',
  },
} as const;

export type TvCopy = (typeof TV_COPY_BY_LANGUAGE)[Language];

export function tvCopy(language: Language): TvCopy {
  return TV_COPY_BY_LANGUAGE[language] ?? TV_COPY_BY_LANGUAGE.uz;
}

/** Uzbek copy kept for callers that do not need language selection. */
export const TV_COPY = TV_COPY_BY_LANGUAGE.uz;
