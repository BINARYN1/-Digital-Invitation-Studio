# Product User Journey

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Existing User Journey

The platform already supports the following stages:

| Stage | Status | Notes |
|-------|--------|-------|
| 1. Visit platform | Implemented | Home page with hero, featured templates, categories |
| 2. Discover templates | Implemented | Templates page with filtering, search, sort |
| 3. Explore template details | Implemented | TemplateDetail page with preview, facts, opening experience |
| 4. Select template | Implemented | "Use this template" button creates draft |
| 5. Start creating | Implemented | Editor opens with selected template |
| 6. Enter event information | Implemented | Content tab with title, names, date, venue |
| 7. Customize design | Implemented | Design tab with template switch, palette, font |
| 8. Preview invitation | Implemented | "View" link saves and opens public preview |
| 9. Save project | Implemented | Auto-save with status indicator |
| 10. Publish invitation | Implemented | Publish button with URL generation |
| 11. Shareable URL | Implemented | `/i/:slug` public route |
| 12. Guests open invitation | Implemented | Public invitation with opening experience |
| 13. Guest interaction | Implemented | RSVP, music, map, gallery |
| 14. RSVP submission | Implemented | RSVP form with validation |
| 15. Owner manages results | Implemented | Dashboard with invitation management |

## 2. User Journey Details

### Stage 1: Visit platform
- Route: `/`
- Components: Home.tsx, Seo, Motion
- Features: Hero experience, featured templates, category discovery, how it works
- Status: Fully implemented

### Stage 2: Discover templates
- Route: `/shablonlar`
- Components: Templates.tsx, TemplateCard, TemplatePreview
- Features: Category filter, search, sort, featured templates
- Status: Fully implemented

### Stage 3: Explore template details
- Route: `/shablon/:id`
- Components: TemplateDetail.tsx
- Features: Large preview, name, category, description, facts, media, opening experience
- Status: Fully implemented

### Stage 4: Select template
- Action: Click "Use this template" button
- Result: Creates draft invitation, navigates to editor
- Status: Fully implemented

### Stage 5: Start creating
- Route: `/editor/:id`
- Components: Editor.tsx, StudioContext
- Features: Tabbed interface, live preview, save status
- Status: Fully implemented

### Stage 6: Enter event information
- Tab: Content
- Fields: Title, names, date, time, venue, description
- Template-aware: Yes, fields adapt to template
- Status: Fully implemented

### Stage 7: Customize design
- Tab: Design
- Features: Template switch, palette, font, ornament, 3D
- Status: Fully implemented

### Stage 8: Preview invitation
- Action: "View" link saves and opens public preview
- Route: `/i/:slug?preview=1`
- Status: Fully implemented

### Stage 9: Save project
- Auto-save with debounce
- Save status indicator (saved/saving/dirty)
- Status: Fully implemented

### Stage 10: Publish invitation
- Action: "Publish" button
- Result: Generates public URL
- Status: Fully implemented

### Stage 11: Shareable URL
- Format: `/i/:slug`
- Features: Copy link, native share, Telegram
- Status: Fully implemented

### Stage 12: Guests open invitation
- Route: `/i/:slug`
- Features: Opening experience, cinematic, RSVP, music, map
- Status: Fully implemented

### Stage 13: Guest interaction
- Features: Music controls, map link, gallery, RSVP
- Status: Fully implemented

### Stage 14: RSVP submission
- Form: Name, attendance, guest count, message
- Validation: Required fields, duplicate prevention
- Status: Fully implemented (live DB untested)

### Stage 15: Owner manages results
- Route: `/dashboard`
- Features: Filter, sort, search, edit, publish, archive, delete
- Status: Fully implemented

## 3. Missing or Partial Stages

| Stage | Gap | Priority |
|-------|-----|----------|
| Media upload | Upload progress and error handling could be improved | Medium |
| Autosave timing | Could be more reliable with retry | Medium |
| RSVP export | Not implemented | Low |
| Custom domain | Not implemented; documented as future architecture | Low |
| Payment | Not implemented; only infrastructure | Low |
| Notifications | Partial: save/publish notifications exist | Low |

## 4. Architecture Dependencies

- Supabase: accounts, cloud invitations, RSVP, media (requires live project).
- Vercel-style serverless: OG image endpoint, sitemap (untested on target host).
- AI proxy: optional, disabled by default.
- 3D scenes: lazy-loaded, requires WebGL support.

## 5. Summary

The core user journey (1-15) is fully implemented in the frontend. Missing
features are primarily backend-dependent (Supabase live testing, payment,
custom domains) or optional enhancements (RSVP export, notifications).
No critical gaps exist in the frontend user journey.
