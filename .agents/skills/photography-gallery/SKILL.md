---
name: photography-gallery
description: Premium photography presentation system for digital invitations.
---

# Invitation Photography & Gallery Experience

## Purpose

Use this skill to verify and improve the photography presentation system for
digital invitations. Gallery styles, upload system, image presentation,
editor integration, public experience, and performance.

## Gallery Styles

| Style | Description | Use Case |
|-------|-------------|----------|
| Editorial | Magazine-style layout with captions | Wedding story |
| Filmstrip | Horizontal scroll of photos | Event timeline |
| Magazine | Asymmetric grid with large hero | Portfolio |
| Polaroid | Rotated cards with shadows | Casual, vintage |
| Minimal | Clean grid with whitespace | Modern, elegant |
| Cinematic | Full-screen with fade transitions | Dramatic |
| Asymmetric | Varied sizes in masonry | Artistic |

## Upload System

### Safe Image Handling

- **Validation**: File type (JPEG, PNG, WebP), size limits.
- **Size restrictions**: Max 10MB per image, recommended 2MB.
- **Compression**: Client-side resize before upload.
- **Crop settings**: Aspect ratio presets (1:1, 4:3, 16:9, 3:4).
- **Fallback**: Placeholder if upload fails.

### Upload Flow

1. User selects file.
2. Client validates type and size.
3. Client resizes if needed.
4. User crops if desired.
5. Upload to Supabase Storage.
6. URL stored in invitation data.
7. Preview updates.

### Media Asset Management

- `MediaLibrary` component handles upload, crop, assign.
- `MediaAssetMeta` tracks dimensions, size, format.
- `useMediaSrc` resolves URLs with fallback.
- `TargetKind`: cover, portrait, secondary, gallery.

## Image Presentation

### Correct Aspect Ratios

- Cover: 16:9 (hero), 3:4 (portrait).
- Gallery: 4:3 (landscape), 1:1 (square).
- Thumbnail: 1:1 (square).
- Responsive: `object-fit: cover` with proper container.

### Intentional Cropping

- Crop settings stored per image.
- Aspect ratio presets in editor.
- Manual crop with drag handles.
- Preview shows cropped result.

### Responsive Layouts

- Mobile: single column, full width.
- Tablet: 2 columns.
- Desktop: 3-4 columns.
- Masonry for asymmetric layouts.

### Lazy Loading

- First image: `loading="eager"`.
- Subsequent images: `loading="lazy"`.
- Thumbnails: `loading="lazy"`.
- Full-screen: load on demand.

### Fallback Images

- Placeholder SVG for missing images.
- `useMediaSrc` resolves with fallback.
- Error state shows placeholder.
- No broken image icons.

### Full-Screen Viewing

- Expand button on gallery stage.
- Lightbox with keyboard navigation.
- Arrow keys for prev/next.
- Escape to close.
- Focus management.

## Editor Integration

### Photo Configuration

- Upload, crop, assign to slots.
- Preview shows result immediately.
- Template layout preserved.
- No layout breakage on photo change.

### Photo Slots

| Slot | Key | Aspect | Purpose |
|------|-----|--------|---------|
| Cover | cover | 16:9 | Hero background |
| Portrait | portrait | 3:4 | Bride/groom photo |
| Secondary | secondary | 4:3 | Detail photo |
| Gallery | gallery | 4:3 | Gallery photos |

### Validation

- Required slots enforced.
- Max photos per gallery enforced.
- File size limits enforced.
- Format validation enforced.

## Public Experience

### Mobile Photo Viewing

- Touch swipe for gallery navigation.
- Pinch to zoom (optional).
- Full-screen tap.
- Smooth transitions.
- No horizontal scroll.

### Performance on Mobile

- Lazy loading for off-screen images.
- Responsive image sizes (`srcset`).
- WebP with JPEG fallback.
- Compressed thumbnails.

## Performance

### Avoid Full-Resolution

- Generate thumbnails (200px width).
- Generate medium (800px width).
- Serve original only for full-screen.
- Use `srcset` for responsive delivery.
- WebP format preferred.

### Memory Management

- Dispose image objects on unmount.
- Limit concurrent loads.
- Use IntersectionObserver for lazy loading.
- Clear cache on navigation.

## QA Checklist

### Gallery Styles

- [ ] Editorial layout renders correctly.
- [ ] Filmstrip scrolls horizontally.
- [ ] Magazine layout is asymmetric.
- [ ] Polaroid has rotation and shadow.
- [ ] Minimal grid is clean.
- [ ] Cinematic full-screen works.
- [ ] Asymmetric masonry renders.

### Upload System

- [ ] File type validation works.
- [ ] Size limit enforced.
- [ ] Compression works.
- [ ] Crop settings applied.
- [ ] Fallback on failure.
- [ ] Preview updates after upload.

### Image Presentation

- [ ] Aspect ratios correct.
- [ ] Cropping intentional.
- [ ] Responsive layouts work.
- [ ] Lazy loading works.
- [ ] Fallback images show.
- [ ] Full-screen viewing works.

### Editor Integration

- [ ] Photo configuration works.
- [ ] Template layout preserved.
- [ ] No layout breakage.
- [ ] Preview updates immediately.
- [ ] Validation enforced.

### Public Experience

- [ ] Mobile photo viewing smooth.
- [ ] Touch swipe works.
- [ ] No horizontal scroll.
- [ ] Transitions smooth.
- [ ] Full-screen works on mobile.

### Performance

- [ ] No full-resolution loading.
- [ ] Thumbnails generated.
- [ ] srcset used.
- [ ] WebP preferred.
- [ ] Memory managed.

### Accessibility

- [ ] Alt text on all images.
- [ ] Keyboard navigation in gallery.
- [ ] Focus management in lightbox.
- [ ] Screen reader announcements.
- [ ] Reduced motion respected.

## Related Skills

- `media-asset-engineering`: Asset management.
- `responsive-quality-assurance`: Mobile testing.
- `production-product-qa`: Final verification gate.
- `advanced-invitation-editor`: Editor UX.
