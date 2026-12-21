/**
 * Complete User Onboarding & Help Center for Digital Invitation Studio.
 *
 * Provides:
 * - First-time experience introduction.
 * - Guided onboarding with skip option.
 * - Help center content.
 * - Contextual assistance.
 * - Error guidance.
 * - Multilingual support.
 * - Accessibility (keyboard navigation).
 * - Documentation for maintainability.
 * - Testing scenarios.
 */

// ---------- Onboarding ----------

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  target?: string; // CSS selector for highlight
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: string; // required action to proceed
  skippable: boolean;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Xush kelibsiz!',
    description: 'Digital Invitation Studio — raqamli taklifnomalar yaratish platformasi. Bu yerda siz shablon tanlab, o\'zgartirib, nashr qilib va ulashishingiz mumkin.',
    position: 'center',
    skippable: true,
  },
  {
    id: 'template-selection',
    title: 'Shablon tanlash',
    description: 'Shablonlar sahifasidan o\'zingizga mos shablonni tanlang. 211 ta shablon mavjud: to\'y, tug\'ilgan kun, korporativ va boshqalar.',
    target: '.template-grid',
    position: 'bottom',
    skippable: true,
  },
  {
    id: 'editor',
    title: 'Muharrir',
    description: 'Muharrirda shablonni o\'zgartiring: matn, rasmlar, musiqa va dizayn. Barcha o\'zgarishlar avtomatik saqlanadi.',
    target: '.editor',
    position: 'bottom',
    skippable: true,
  },
  {
    id: 'preview',
    title: 'Ko\'rib chiqish',
    description: 'Taklifnomani ko\'rib chiqish uchun "Ko\'rish" tugmasini bosing. Mobil va kompyuter versiyasini tekshiring.',
    target: '.preview-button',
    position: 'top',
    skippable: true,
  },
  {
    id: 'publish',
    title: 'Nashr qilish',
    description: 'Taklifnomani nashr qilish uchun "Nashr qilish" tugmasini bosing. Nashr qilingan taklifnoma havola orqali ulashiladi.',
    target: '.publish-button',
    position: 'top',
    skippable: true,
  },
  {
    id: 'share',
    title: 'Ulashish',
    description: 'Nashr qilingan taklifnomani havola, QR kod yoki ijtimoiy tarmoqlar orqali ulashing.',
    target: '.share-button',
    position: 'top',
    skippable: true,
  },
];

export interface OnboardingState {
  completed: boolean;
  skipped: boolean;
  currentStep: number;
  completedSteps: string[];
  startedAt: string | null;
  completedAt: string | null;
}

export function createInitialOnboardingState(): OnboardingState {
  return {
    completed: false,
    skipped: false,
    currentStep: 0,
    completedSteps: [],
    startedAt: null,
    completedAt: null,
  };
}

export function shouldShowOnboarding(state: OnboardingState): boolean {
  return !state.completed && !state.skipped;
}

export function markStepCompleted(state: OnboardingState, stepId: string): OnboardingState {
  if (state.completedSteps.includes(stepId)) return state;
  return {
    ...state,
    completedSteps: [...state.completedSteps, stepId],
    currentStep: state.currentStep + 1,
  };
}

export function skipOnboarding(state: OnboardingState): OnboardingState {
  return {
    ...state,
    skipped: true,
    completed: false,
  };
}

export function completeOnboarding(state: OnboardingState): OnboardingState {
  return {
    ...state,
    completed: true,
    completedAt: new Date().toISOString(),
  };
}

// ---------- Help Center ----------

export interface HelpArticle {
  id: string;
  category: HelpCategory;
  title: string;
  content: string;
  relatedArticles?: string[];
  keywords?: string[];
}

export type HelpCategory =
  | 'template-selection'
  | 'editor-usage'
  | 'media-uploads'
  | 'publishing'
  | 'sharing'
  | 'rsvp'
  | 'account-settings'
  | 'troubleshooting';

export const HELP_CATEGORIES: { id: HelpCategory; title: string; description: string }[] = [
  { id: 'template-selection', title: 'Shablon tanlash', description: 'Qanday shablon tanlash' },
  { id: 'editor-usage', title: 'Muharrir', description: 'Muharrirdan foydalanish' },
  { id: 'media-uploads', title: 'Media yuklash', description: 'Rasmlar va videolar' },
  { id: 'publishing', title: 'Nashr qilish', description: 'Taklifnomani nashr qilish' },
  { id: 'sharing', title: 'Ulashish', description: 'Taklifnomani ulashish' },
  { id: 'rsvp', title: 'RSVP', description: 'Javoblar va mehmonlar' },
  { id: 'account-settings', title: 'Hisob sozlamalari', description: 'Profil va sozlamalar' },
  { id: 'troubleshooting', title: 'Muammolar', description: 'Keng tarqalgan muammolar' },
];

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'template-selection-basics',
    category: 'template-selection',
    title: 'Shablon qanday tanlanadi?',
    content: 'Shablonlar sahifasiga o\'ting. Kategoriya bo\'yicha filterlang. Shablonni bosing va "Tanlash" tugmasini bosing.',
    keywords: ['shablon', 'tanlash', 'kategoriya'],
  },
  {
    id: 'template-preview',
    category: 'template-selection',
    title: 'Shablonni ko\'rib chiqish',
    content: 'Shablon kartasidagi "Ko\'rish" tugmasini bosing. Mobil va kompyuter versiyasini tekshiring.',
    keywords: ['ko\'rish', 'preview'],
  },
  {
    id: 'editor-text',
    category: 'editor-usage',
    title: 'Matnni o\'zgartirish',
    content: 'Muharrirda matn maydonini bosing va o\'zgartiring. Sarlavha, ismlar, sana va manzilni kiriting.',
    keywords: ['matn', 'sarlavha', 'ism'],
  },
  {
    id: 'editor-design',
    category: 'editor-usage',
    title: 'Dizaynni o\'zgartirish',
    content: 'Dizayn panelidan rang palitrasini, shriftni va bezaklarni tanlang.',
    keywords: ['dizayn', 'rang', 'shrift'],
  },
  {
    id: 'editor-music',
    category: 'editor-usage',
    title: 'Musiqa qo\'shish',
    content: 'Musiqa panelidan musiqa tanlang yoki o\'z musiqangizni yuklang.',
    keywords: ['musiqa', 'audio'],
  },
  {
    id: 'media-upload-image',
    category: 'media-uploads',
    title: 'Rasm yuklash',
    content: 'Rasm yuklash uchun "Yuklash" tugmasini bosing. JPG, PNG, WebP formatlar qo\'llab-quvvatlanadi. Maksimal hajm: 10MB.',
    keywords: ['rasm', 'yuklash', 'image'],
  },
  {
    id: 'media-upload-video',
    category: 'media-uploads',
    title: 'Video yuklash',
    content: 'Video yuklash uchun "Yuklash" tugmasini bosing. MP4 format qo\'llab-quvvatlanadi. Maksimal hajm: 50MB.',
    keywords: ['video', 'yuklash'],
  },
  {
    id: 'publish-basics',
    category: 'publishing',
    title: 'Taklifnomani nashr qilish',
    content: 'Muharrirda "Nashr qilish" tugmasini bosing. Taklifnoma havola orqali ulashiladi. Nashr qilingan taklifnoma tahrirlanishi mumkin.',
    keywords: ['nashr', 'publish', 'havola'],
  },
  {
    id: 'share-link',
    category: 'sharing',
    title: 'Havola orqali ulashish',
    content: 'Nashr qilingan taklifnomaning havolasini nusxalang va ulashing.',
    keywords: ['havola', 'link', 'ulashish'],
  },
  {
    id: 'share-qr',
    category: 'sharing',
    title: 'QR kod orqali ulashish',
    content: 'QR kod yaratish uchun "QR kod" tugmasini bosing. Kodni saqlang va ulashing.',
    keywords: ['qr', 'kod'],
  },
  {
    id: 'rsvp-overview',
    category: 'rsvp',
    title: 'RSVP nima?',
    content: 'RSVP — mehmonlarning kelishini tasdiqlash. Taklifnomaga RSVP formasi qo\'shiladi.',
    keywords: ['rsvp', 'javob', 'mehmon'],
  },
  {
    id: 'rsvp-manage',
    category: 'rsvp',
    title: 'RSVP javoblarini boshqarish',
    content: 'Dashboarddan RSVP javoblarini ko\'ring. Mehmonlar ro\'yxatini eksport qiling.',
    keywords: ['rsvp', 'dashboard', 'eksport'],
  },
  {
    id: 'account-profile',
    category: 'account-settings',
    title: 'Profilni o\'zgartirish',
    content: 'Sozlamalar sahifasidan ism, telefon va avatar o\'zgartiring.',
    keywords: ['profil', 'sozlamalar'],
  },
  {
    id: 'account-password',
    category: 'account-settings',
    title: 'Parolni o\'zgartirish',
    content: 'Sozlamalar sahifasidan parolni o\'zgartiring.',
    keywords: ['parol', 'password'],
  },
];

// ---------- Contextual Assistance ----------

export interface ContextualHelp {
  id: string;
  target: string; // CSS selector
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  trigger: 'hover' | 'focus' | 'click';
  dismissible: boolean;
}

export const CONTEXTUAL_HELP: ContextualHelp[] = [
  {
    id: 'editor-zoom',
    target: '.editor__zoom',
    title: 'Masshtab',
    content: 'Taklifnomani kattalashtirish yoki kichiklashtirish uchun foydalaning.',
    position: 'bottom',
    trigger: 'hover',
    dismissible: true,
  },
  {
    id: 'editor-layers',
    target: '.editor__layers',
    title: 'Qatlamlar',
    content: 'Elementlarni tartibga solish va yashirish uchun foydalaning.',
    position: 'right',
    trigger: 'hover',
    dismissible: true,
  },
  {
    id: 'publish-status',
    target: '.publish-status',
    title: 'Nashr holati',
    content: 'Taklifnoma nashr qilingan yoki qoralama holatida.',
    position: 'top',
    trigger: 'hover',
    dismissible: true,
  },
];

// ---------- Error Guidance ----------

export interface ErrorGuide {
  code: string;
  title: string;
  description: string;
  action: string;
  severity: 'info' | 'warning' | 'error';
}

export const ERROR_GUIDES: ErrorGuide[] = [
  {
    code: 'NETWORK_ERROR',
    title: 'Internet aloqasi yo\'q',
    description: 'Internet aloqasi uzildi. O\'zgarishlar saqlanmagan bo\'lishi mumkin.',
    action: 'Internet aloqasini tekshiring va sahifani yangilang.',
    severity: 'error',
  },
  {
    code: 'SAVE_FAILED',
    title: 'Saqlashda xatolik',
    description: 'Taklifnoma saqlanmadi. Qayta urinib ko\'ring.',
    action: 'Saqlash tugmasini qayta bosing.',
    severity: 'error',
  },
  {
    code: 'UPLOAD_FAILED',
    title: 'Yuklashda xatolik',
    description: 'Fayl yuklanmadi. Fayl hajmi yoki formatini tekshiring.',
    action: 'Fayl hajmi 10MB dan kichik va format JPG/PNG/WebP ekanligini tekshiring.',
    severity: 'warning',
  },
  {
    code: 'PUBLISH_FAILED',
    title: 'Nashr qilishda xatolik',
    description: 'Taklifnoma nashr qilinmadi.',
    action: 'Barcha majburiy maydonlarni to\'ldiring va qayta urinib ko\'ring.',
    severity: 'error',
  },
  {
    code: 'SESSION_EXPIRED',
    title: 'Sessiya tugadi',
    description: 'Hisobingizdan chiqdingiz.',
    action: 'Qayta kiring.',
    severity: 'warning',
  },
  {
    code: 'TEMPLATE_NOT_FOUND',
    title: 'Shablon topilmadi',
    description: 'Tanlangan shablon mavjud emas.',
    action: 'Boshqa shablon tanlang.',
    severity: 'error',
  },
];

// ---------- Multilingual Support ----------

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  { code: 'uz', name: 'Uzbek', nativeName: 'O\'zbek', direction: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr' },
];

// ---------- Accessibility ----------

export interface AccessibilityConfig {
  keyboardNavigation: boolean;
  focusVisible: boolean;
  ariaLabels: boolean;
  screenReaderSupport: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_ACCESSIBILITY_CONFIG: AccessibilityConfig = {
  keyboardNavigation: true,
  focusVisible: true,
  ariaLabels: true,
  screenReaderSupport: true,
  reducedMotion: true,
};

// ---------- Testing ----------

export interface OnboardingTestScenario {
  name: string;
  description: string;
  steps: string[];
  expected: string;
}

export const ONBOARDING_TEST_SCENARIOS: OnboardingTestScenario[] = [
  {
    name: 'First-time user',
    description: 'New user sees onboarding',
    steps: ['New user registers', 'Opens app', 'Onboarding starts'],
    expected: 'Onboarding shown, can complete or skip',
  },
  {
    name: 'Returning user',
    description: 'Returning user skips onboarding',
    steps: ['User logs in', 'Opens app', 'Onboarding not shown'],
    expected: 'Onboarding not shown (completed)',
  },
  {
    name: 'Skip onboarding',
    description: 'User skips onboarding',
    steps: ['User starts onboarding', 'Clicks skip', 'Onboarding closes'],
    expected: 'Onboarding skipped, not shown again',
  },
  {
    name: 'Keyboard navigation',
    description: 'Onboarding navigable by keyboard',
    steps: ['User uses Tab/Enter/Escape', 'Navigates steps'],
    expected: 'All steps accessible via keyboard',
  },
];

// ---------- Documentation ----------

export function getOnboardingDocumentation(): string {
  return `
# Onboarding & Help Center Guide

## Onboarding Flow

1. Welcome screen.
2. Template selection guide.
3. Editor guide.
4. Preview guide.
5. Publish guide.
6. Share guide.

## Skip Option

- Users can skip at any step.
- Skipped onboarding is not shown again.
- Completed onboarding is not shown again.

## Help Center

### Categories

- Template selection
- Editor usage
- Media uploads
- Publishing
- Sharing
- RSVP
- Account settings
- Troubleshooting

### Adding Help Articles

1. Add article to HELP_ARTICLES array.
2. Include category, title, content, keywords.
3. Add related articles if needed.

## Contextual Help

- Shown near complicated controls.
- Triggered by hover/focus/click.
- Dismissible.
- Not intrusive.

## Error Guidance

- Actionable explanations.
- Clear next steps.
- Severity levels.

## Multilingual Support

- Uzbek (uz)
- Russian (ru)
- English (en)
- Respects existing language system.

## Accessibility

- Keyboard navigation.
- Focus visible.
- ARIA labels.
- Screen reader support.
- Reduced motion.

## Testing

- First-time users.
- Returning users.
- Users who skip.
- Keyboard navigation.
`;
}
