---
name: user-onboarding
description: Complete user onboarding and help center for Digital Invitation Studio. Covers first-time experience, guided onboarding, help center, contextual assistance, error guidance, multilingual support, accessibility, and testing.
---

# Complete User Onboarding & Help Center

## Purpose

Use this skill to verify and improve the onboarding and help center system for Digital Invitation Studio. Covers first-time experience, guided onboarding, help center, contextual assistance, error guidance, multilingual support, accessibility, and testing.

## When to use

- Improving onboarding flow.
- Adding help content.
- Before a production release.
- When a user reports confusion.
- When testing first-time experience.

## First-Time Experience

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

### Rules

- Show onboarding to first-time users.
- Allow skip at any step.
- Do not show again if completed.
- Do not show again if skipped.

## Guided Onboarding

### Contextual Guidance

- Highlight relevant UI elements.
- Show tooltip or popover.
- Allow dismissal.
- Respect user preference.

### Skip Option

- Skip button always visible.
- Skip marks onboarding as skipped.
- Skipped onboarding not shown again.

## Help Center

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

### Help Articles

- 14 articles covering all categories.
- Searchable by keywords.
- Related articles linked.

## Contextual Assistance

### Contextual Help

- Shown near complicated controls.
- Triggered by hover/focus/click.
- Dismissible.
- Not intrusive.

## Error Guidance

### Error Guides

| Code | Title | Severity |
|------|-------|----------|
| NETWORK_ERROR | Internet aloqasi yo'q | error |
| SAVE_FAILED | Saqlashda xatolik | error |
| UPLOAD_FAILED | Yuklashda xatolik | warning |
| PUBLISH_FAILED | Nashr qilishda xatolik | error |
| SESSION_EXPIRED | Sessiya tugadi | warning |
| TEMPLATE_NOT_FOUND | Shablon topilmadi | error |

## Multilingual Support

### Supported Languages

| Code | Name | Native Name |
|------|------|-------------|
| uz | Uzbek | O'zbek |
| ru | Russian | Русский |
| en | English | English |

## Accessibility

### Features

- Keyboard navigation.
- Focus visible.
- ARIA labels.
- Screen reader support.
- Reduced motion.

## Testing

### Test Scenarios

1. First-time user: sees onboarding.
2. Returning user: skips onboarding.
3. Skip onboarding: not shown again.
4. Keyboard navigation: all steps accessible.

## Implementation Files

- `src/lib/onboarding.ts` — Onboarding and help center module.

## Related Skills

- `production-product-qa`: Onboarding verification gate.
- `premium-ui-ux-designer`: UX design.
- `production-release-engineering`: Onboarding deployment.

## Important Notes

- **Do not force onboarding.** Allow skip.
- **Do not repeat completed instructions.** Respect state.
- **Do not use intrusive popups.** Keep it subtle.
- **Do not block keyboard navigation.** Ensure accessibility.

## Release Checklist

- [ ] Onboarding flow implemented.
- [ ] Skip option works.
- [ ] Help center populated.
- [ ] Contextual help works.
- [ ] Error guidance complete.
- [ ] Multilingual support.
- [ ] Accessibility verified.
- [ ] All test cases pass.