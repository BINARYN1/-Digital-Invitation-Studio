import type {
  CategoryId,
  DisplayFontId,
  Invitation,
  InvitationContent,
  InvitationDesign,
  LayoutId,
  MusicSelection,
  Template,
  ThreeDMode,
  ValidationErrors,
} from './types';
import { PALETTES, TEMPLATE_PHOTOS, getTemplate } from './templates/catalog';
import { VINTAGE_TV_TEMPLATE_ID, defaultQuiz } from './templates/experiences';
import { pageEntry } from './i18n-pages';
import type { Language } from './i18n';
import { token, uid, uniqueSlug } from './id';
import { recommendedTrackFor } from './music';

const CATEGORY_COPY: Record<CategoryId, { title: string; message: string; dress: string }> = {
  nikoh: {
    title: 'Nikoh to‘yi',
    message:
      "Qalbimiz bir bo‘ldi. Hayotimizning eng baxtli kunini siz azizlar bilan birga nishonlashni niyat qildik. Tashrifingiz biz uchun eng katta sovg‘a.",
    dress: 'Oq va nozik pushti ohanglar',
  },
  fotiha: {
    title: 'Fotiha to‘yi',
    message:
      "Ikki oilaning roziligi bilan fotiha marosimini o‘tkazamiz. Duolaringiz va tashrifingiz biz uchun qadrli.",
    dress: 'Klassik va vazmin',
  },
  'qiz-uzatish': {
    title: 'Qiz uzatish',
    message:
      "Qizimizning ona uyidan chiqish kuni. Bu iliq kechada sizni ham yonimizda ko‘rishni istaymiz.",
    dress: 'Iliq va ochiq ranglar',
  },
  sunnat: {
    title: 'Sunnat to‘yi',
    message:
      "O‘g‘limizning sunnat to‘yini nishonlaymiz. Farzandimiz uchun duo qilishga tashrif buyuring.",
    dress: 'Erkin va qulay',
  },
  beshik: {
    title: 'Beshik to‘yi',
    message:
      "Chaqaloqimizni beshikka solmoqdamiz. Ilk bayramimizga sizni chin dildan taklif qilamiz.",
    dress: 'Yumshoq va iliq ranglar',
  },
  'tugilgan-kun': {
    title: 'Tug‘ilgan kun',
    message:
      "Yana bir yil, yana bir quvonch. Tug‘ilgan kunimni siz bilan birga nishonlashni xohlayman.",
    dress: 'Erkin uslub',
  },
  yubiley: {
    title: 'Yubiley',
    message:
      "Umrimizning muhim sanasini oilamiz va do‘stlarimiz davrasida nishonlaymiz. Sizni kutamiz.",
    dress: 'Tantanali, qorong‘i ohanglar',
  },
  bitiruv: {
    title: 'Bitiruv kechasi',
    message:
      "O‘qish yillari yakunlandi. Yangi yo‘l boshlanishini siz azizlar bilan nishonlaymiz.",
    dress: 'Zamonaviy va yorqin',
  },
  'nahor-oshi': {
    title: 'Nahor oshi',
    message:
      "Tonggi dasturxonimizga tashrif buyurib, duo qilishingizni so‘raymiz. Mehmonimiz bo‘ling.",
    dress: 'Qulay kundalik',
  },
  korporativ: {
    title: 'Korporativ kecha',
    message:
      "Yakunlangan yil va erishilgan natijalar uchun jamoamizni bir joyga yig‘moqdamiz. Ishtirokingiz uchun minnatdormiz.",
    dress: 'Business casual',
  },
  boshqa: {
    title: 'Maxsus kun',
    message:
      "Hayotimizdagi muhim kunni siz bilan birga nishonlashni istaymiz. Tashrifingiz uchun tashakkur.",
    dress: 'Erkin uslub',
  },
};

export function defaultDateISO(daysAhead = 75): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function defaultContent(template: Template): InvitationContent {
  const copy = CATEGORY_COPY[template.category];
  const weddingLike = template.category === 'nikoh' || template.category === 'fotiha';
  return {
    eventTitle: copy.title,
    firstName: weddingLike ? 'Aziza' : 'Kamola',
    secondName: weddingLike ? 'Sardor' : '',
    firstParents: weddingLike ? "Rahimovlar oilasi" : '',
    secondParents: weddingLike ? 'Yusupovlar oilasi' : '',
    dateISO: defaultDateISO(),
    timeText: '18:00',
    venue: weddingLike ? '«Navro‘z» to‘yxonasi' : '«Bog‘» restorani',
    address: 'Toshkent shahri, Amir Temur shoh ko‘chasi 12',
    venues: [
      {
        id: uid('v_'),
        name: weddingLike ? '«Navro‘z» to‘yxonasi' : '«Bog‘» restorani',
        address: 'Toshkent shahri, Amir Temur shoh ko‘chasi 12',
      },
    ],
    timeZone: 'Asia/Tashkent',
    message: copy.message,
    dressCode: copy.dress,
    program: [
      { id: uid('p_'), time: '17:30', title: "Mehmonlarni kutib olish" },
      { id: uid('p_'), time: '18:00', title: 'Marosim boshlanishi' },
      { id: uid('p_'), time: '19:30', title: 'Kechki ziyofat' },
      { id: uid('p_'), time: '21:00', title: "Raqs va tabriklar" },
    ],
    contacts: [{ id: uid('c_'), name: 'Aloqa uchun', phone: '+998 90 000 00 00' }],
    messageRu: '',
    messageEn: '',
    giftHolder: '',
    giftCard: '',
    giftNote: '',
    ceremony:
      template.category === 'nikoh'
        ? 'Nikoh marosimi'
        : template.category === 'fotiha'
          ? 'Fotiha marosimi'
          : '',
    reception:
      template.category === 'nikoh'
        ? 'Ziyofat va raqs'
        : template.category === 'fotiha'
          ? 'Ziyofat'
          : '',
    closing: 'Sizni kutamiz — tashrifingiz biz uchun eng katta sovg‘a.',
    gallery: [],
    // The interactive story template ships with four editable questions.
    quiz: template.id === VINTAGE_TV_TEMPLATE_ID ? defaultQuiz() : undefined,
  };
}

export function defaultDesign(template: Template): InvitationDesign {
  return {
    layout: template.layout,
    palette: template.palette,
    font: template.font,
    photos: { cover: '', portrait: '', secondary: '' },
    ornament: true,
  };
}

/**
 * Applies a new template while keeping the host's own work.
 *
 * The template owns layout, palette, font and ornament defaults. Everything
 * the host added stays: invitation content, uploaded photos, the uploaded
 * opening film, cinematic overrides, custom controls, explicit section order,
 * guests, RSVPs and views. Music keeps a track the host chose; otherwise it
 * follows the new template's recommendation.
 */
export function applyTemplateToInvitation(invitation: Invitation, template: Template): Invitation {
  const previous = invitation.design;
  const next = defaultDesign(template);
  const photos = { ...next.photos };
  for (const key of ['cover', 'portrait', 'secondary'] as const) {
    const uploaded = previous.photos?.[key]?.trim();
    if (uploaded) photos[key] = previous.photos[key];
  }
  const previousRecommended = recommendedTrackFor(invitation.templateId);
  const hostChoseTrack =
    Boolean(invitation.music.trackId) && invitation.music.trackId !== previousRecommended;

  return {
    ...invitation,
    templateId: template.id,
    design: {
      ...next,
      photos,
      ...(previous.film ? { film: previous.film } : {}),
      ...(previous.cinematic ? { cinematic: previous.cinematic } : {}),
      ...(previous.custom ? { custom: previous.custom } : {}),
      ...(previous.sections ? { sections: previous.sections } : {}),
    },
    threeD: template.threeD,
    music: {
      ...invitation.music,
      trackId: hostChoseTrack ? invitation.music.trackId : recommendedTrackFor(template.id),
    },
    updatedAt: new Date().toISOString(),
  };
}

export function defaultMusic(templateId = '', enabled = true): MusicSelection {
  return { trackId: recommendedTrackFor(templateId), volume: 0.55, enabled };
}

export function createInvitation(template: Template, musicEnabled = true): Invitation {
  const content = defaultContent(template);
  const now = new Date().toISOString();
  return {
    id: uid('inv_'),
    slug: uniqueSlug(`${content.firstName} ${content.secondName} ${template.name}`),
    templateId: template.id,
    title: `${content.firstName}${content.secondName ? ` va ${content.secondName}` : ''} — ${content.eventTitle}`,
    status: 'draft',
    content,
    design: defaultDesign(template),
    music: defaultMusic(template.id, template.threeD !== 'none' && musicEnabled),
    threeD: template.threeD,
    guests: [],
    rsvps: [],
    views: [],
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
}

/** Builds an unsaved invitation used for catalogue previews. */
export function previewInvitation(template: Template, overrides: Partial<Invitation> = {}): Invitation {
  const invitation = createInvitation(template, false);
  return {
    ...invitation,
    id: `preview_${template.id}`,
    slug: `preview-${template.id}`,
    ...overrides,
  };
}

/**
 * Personal guest link token. 24 characters from a 32-character alphabet is
 * about 120 bits of randomness. The database default is 16 random bytes.
 */
export function newGuestToken(): string {
  return token(24);
}

export function newGuest(name: string, group = '', seats = 1) {
  return {
    id: uid('g_'),
    name: name.trim(),
    token: newGuestToken(),
    group,
    seats,
    createdAt: new Date().toISOString(),
  };
}

export function validateInvitation(
  invitation: Invitation,
  language: Language = 'uz',
): ValidationErrors {
  const errors: ValidationErrors = {};
  const { content } = invitation;
  const idx = language === 'ru' ? 1 : language === 'en' ? 2 : 0;
  const v = (key: Parameters<typeof pageEntry>[0]) => pageEntry(key)[idx];

  if (!invitation.title.trim()) errors.title = v('valTitle');
  if (!content.eventTitle.trim()) errors.eventTitle = v('valEventTitle');
  if (!content.firstName.trim()) errors.firstName = v('valFirstName');
  if (!content.dateISO) errors.dateISO = v('valDate');
  else if (Number.isNaN(new Date(`${content.dateISO}T00:00:00`).getTime()))
    errors.dateISO = v('valDateInvalid');
  if (!content.venue.trim()) errors.venue = v('valVenue');
  else if (content.venue.trim().length < 2) errors.venue = v('valVenueShort');
  if (content.message.length > 900) errors.message = v('valMessage');
  if (content.timeText && !/^\d{1,2}:\d{2}$/.test(content.timeText))
    errors.timeText = v('valTime');

  return errors;
}

export function isPublishable(invitation: Invitation): boolean {
  return Object.keys(validateInvitation(invitation)).length === 0;
}

export const LAYOUT_OPTIONS: { id: LayoutId; name: string }[] = [
  { id: 'classic-frame', name: 'Klassik ramka' },
  { id: 'editorial-split', name: 'Jurnal bo\'linishi' },
  { id: 'photo-overlay', name: 'Surat ustida' },
  { id: 'minimal-type', name: 'Faqat harf' },
  { id: 'floral-arch', name: 'Gul ravoq' },
  { id: 'program-timeline', name: 'Dastur chizig\'i' },
  { id: 'duotone-band', name: 'Rangli polosa' },
  { id: 'letterpress', name: 'Tipo bosma' },
  { id: 'night-gold', name: 'Tun va oltin' },
  { id: 'grid-poster', name: 'Shveytsariya plakati' },
  { id: 'card-qr', name: 'Karta va kod' },
  { id: 'ribbon', name: 'Lenta' },
];

export const FONT_OPTIONS: { id: DisplayFontId; label: string }[] = [
  { id: 'cormorant', label: 'Cormorant (serif)' },
  { id: 'jost', label: 'Jost (geometrik)' },
  { id: 'inter', label: 'Inter (neytral)' },
];

export const THREE_D_OPTIONS: { id: ThreeDMode; label: string; note: string }[] = [
  { id: 'envelope', label: '3D konvert', note: 'Konvert ochiladi va karta chiqadi' },
  { id: 'book', label: '3D kitob', note: 'Muqovali kitob, sahifa varaqlanadi' },
  { id: 'none', label: 'Ochilishsiz', note: 'To\'g\'ridan-to\'g\'ri taklifnoma' },
];

/** Local, non-AI helper: curated palette pairings offered in the editor. */
export const PALETTE_SUGGESTIONS: { label: string; paletteIds: string[]; note: string }[] = [
  { label: 'To\'y uchun', paletteIds: ['ivory', 'sand', 'blush'], note: "Iliq neytrallar va yumshoq pushti" },
  { label: 'Tungi tantana', paletteIds: ['midnight', 'forest', 'indigo'], note: "Qorong'i fon va metall aksent" },
  { label: 'Zamonaviy', paletteIds: ['stone', 'slate', 'sage'], note: "Sovuq neytrallar va yashil" },
  { label: 'Iliq kuz', paletteIds: ['terracotta', 'clay', 'plum'], note: "Loy, terrakota va olxo'ri" },
];

export function resolveTemplatePhoto(invitation: Invitation, key: keyof InvitationDesign['photos']): string {
  const uploaded = invitation.design.photos[key];
  if (uploaded) return uploaded;
  const template = getTemplate(invitation.templateId);
  if (key === 'secondary') return TEMPLATE_PHOTOS.secondary;
  if (key === 'portrait') return TEMPLATE_PHOTOS.portrait;
  return TEMPLATE_PHOTOS[(template?.photo ?? 'cover') === 'secondary' ? 'secondary' : 'cover'];
}

export function paletteById(id: string) {
  return PALETTES[id] ?? PALETTES.ivory;
}
