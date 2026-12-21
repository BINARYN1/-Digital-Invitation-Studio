# Complete User Onboarding & Help Center

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. First-Time Experience

### Onboarding Steps

| Step | Title | Description |
|------|-------|-------------|
| welcome | Xush kelibsiz! | Platform introduction |
| template-selection | Shablon tanlash | How to select a template |
| editor | Muharrir | How to customize |
| preview | Ko'rib chiqish | How to preview |
| publish | Nashr qilish | How to publish |
| share | Ulashish | How to share |

### Onboarding State

- completed: boolean
- skipped: boolean
- currentStep: number
- completedSteps: string[]
- startedAt: string | null
- completedAt: string | null

## 2. Guided Onboarding

### Contextual Guidance

- Highlight relevant UI elements.
- Show tooltip or popover.
- Allow dismissal.
- Respect user preference.

### Skip Option

- Skip button always visible.
- Skip marks onboarding as skipped.
- Skipped onboarding not shown again.

## 3. Help Center

### Categories

| Category | Description |
|----------|-------------|
| template-selection | How to select a template |
| editor-usage | How to use the editor |
| media-uploads | Images and videos |
| publishing | How to publish |
| sharing | How to share |
| rsvp | Responses and guests |
| account-settings | Profile and settings |
| troubleshooting | Common problems |

### Help Articles (14)

1. Shablon qanday tanlanadi?
2. Shablonni ko'rib chiqish
3. Matnni o'zgartirish
4. Dizaynni o'zgartirish
5. Musiqa qo'shish
6. Rasm yuklash
7. Video yuklash
8. Taklifnomani nashr qilish
9. Havola orqali ulashish
10. QR kod orqali ulashish
11. RSVP nima?
12. RSVP javoblarini boshqarish
13. Profilni o'zgartirish
14. Parolni o'zgartirish

## 4. Contextual Assistance

### Contextual Help (3)

| ID | Target | Trigger |
|----|--------|---------|
| editor-zoom | .editor__zoom | hover |
| editor-layers | .editor__layers | hover |
| publish-status | .publish-status | hover |

## 5. Error Guidance

### Error Guides (6)

| Code | Title | Severity |
|------|-------|----------|
| NETWORK_ERROR | Internet aloqasi yo'q | error |
| SAVE_FAILED | Saqlashda xatolik | error |
| UPLOAD_FAILED | Yuklashda xatolik | warning |
| PUBLISH_FAILED | Nashr qilishda xatolik | error |
| SESSION_EXPIRED | Sessiya tugadi | warning |
| TEMPLATE_NOT_FOUND | Shablon topilmadi | error |

## 6. Multilingual Support

### Supported Languages

| Code | Name | Native Name |
|------|------|-------------|
| uz | Uzbek | O'zbek |
| ru | Russian | Русский |
| en | English | English |

## 7. Accessibility

### Features

- Keyboard navigation.
- Focus visible.
- ARIA labels.
- Screen reader support.
- Reduced motion.

## 8. Testing

### Test Scenarios

1. First-time user: sees onboarding.
2. Returning user: skips onboarding.
3. Skip onboarding: not shown again.
4. Keyboard navigation: all steps accessible.

## 9. Implementation

### Files

- `src/lib/onboarding.ts` — Onboarding and help center module.

### API

```typescript
// Onboarding state
createInitialOnboardingState(): OnboardingState
shouldShowOnboarding(state: OnboardingState): boolean
markStepCompleted(state: OnboardingState, stepId: string): OnboardingState
skipOnboarding(state: OnboardingState): OnboardingState
completeOnboarding(state: OnboardingState): OnboardingState

// Help center
HELP_CATEGORIES: { id: HelpCategory; title: string; description: string }[]
HELP_ARTICLES: HelpArticle[]

// Contextual help
CONTEXTUAL_HELP: ContextualHelp[]

// Error guidance
ERROR_GUIDES: ErrorGuide[]

// Documentation
getOnboardingDocumentation(): string
```

## 10. Important Notes

- **Do not force onboarding.** Allow skip.
- **Do not repeat completed instructions.** Respect state.
- **Do not use intrusive popups.** Keep it subtle.
- **Do not block keyboard navigation.** Ensure accessibility.

## 11. Release Checklist

- [ ] Onboarding flow implemented.
- [ ] Skip option works.
- [ ] Help center populated.
- [ ] Contextual help works.
- [ ] Error guidance complete.
- [ ] Multilingual support.
- [ ] Accessibility verified.
- [ ] All test cases pass.