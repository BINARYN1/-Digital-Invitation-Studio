import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  CATEGORIES,
  TEMPLATES,
  TEMPLATE_PHOTOS,
  PALETTES,
  FONTS,
  LAYOUTS,
} from '../src/lib/templates/catalog';
import { previewInvitation, applyTemplateToInvitation } from '../src/lib/invitation';
import { openingMeta, previewVisual } from '../src/lib/templates/preview';
import { allTemplateRecipes } from '../src/lib/templates/identity';
import { styleOf } from '../src/lib/templates/styles';
import { validateAllTemplates } from '../src/lib/templates/validator';
import { createSnapshot, publicViewOf } from '../src/lib/publish';
import type { Invitation } from '../src/lib/types';

const publicFile = (path: string) => existsSync(join(process.cwd(), 'public', path));

describe('template factory invariants', () => {
  test('registry has unique, complete templates in valid categories', () => {
    const ids = TEMPLATES.map((template) => template.id);
    expect(new Set(ids).size).toBe(TEMPLATES.length);
    expect(TEMPLATES.length).toBe(211);
    const categoryIds = new Set(CATEGORIES.map((category) => category.id));
    const layoutIds = new Set(LAYOUTS.map((layout) => layout.id));
    for (const template of TEMPLATES) {
      expect(template.name.trim().length).toBeGreaterThan(0);
      expect(template.description.trim().length).toBeGreaterThan(0);
      expect(template.traits.length).toBeGreaterThan(0);
      expect(categoryIds.has(template.category)).toBe(true);
      expect(layoutIds.has(template.layout)).toBe(true);
      expect(FONTS[template.font]).toBeTruthy();
      expect(PALETTES[template.palette.id]).toBeTruthy();
      expect(styleOf(template).id).toBeTruthy();
    }
  });

  test('validator summary never counts every template as both valid and invalid', () => {
    const { summary } = validateAllTemplates();
    expect(summary.total).toBe(TEMPLATES.length);
    expect(summary.valid).toBe(TEMPLATES.length);
    expect(summary.invalid).toBe(0);
    expect(summary.duplicateIds).toBe(false);
    expect(summary.totalErrors).toBe(0);
  });

  test('every template recipe is unique and mapped to a registered template', () => {
    const recipes = allTemplateRecipes();
    expect(recipes.length).toBe(TEMPLATES.length);
    const ids = new Set(TEMPLATES.map((template) => template.id));
    expect(new Set(recipes.map((recipe) => recipe.templateId)).size).toBe(recipes.length);
    expect(new Set(recipes.map((recipe) => recipe.signature)).size).toBe(recipes.length);
    expect(new Set(recipes.map((recipe) => recipe.structuralSignature)).size).toBe(recipes.length);
    for (const recipe of recipes) {
      expect(ids.has(recipe.templateId)).toBe(true);
      expect(recipe.component.length).toBeGreaterThan(0);
    }
  });

  test('all local template photos, posters and film sources exist', () => {
    const missing: string[] = [];
    const seen = new Set<string>();
    const check = (path: string | undefined) => {
      if (!path || path.startsWith('http://') || path.startsWith('https://')) return;
      if (!path.startsWith('/') || seen.has(path)) return;
      seen.add(path);
      if (!publicFile(path)) missing.push(path);
    };
    for (const path of Object.values(TEMPLATE_PHOTOS)) check(path);
    for (const template of TEMPLATES) {
      const visual = previewVisual(previewInvitation(template));
      [
        visual.poster,
        visual.fallbackPoster,
        visual.desktopPoster,
        visual.mobilePoster,
        visual.cardPoster,
        visual.desktopSrc,
        visual.mobileSrc,
      ].forEach(check);
    }
    expect(missing).toEqual([]);
    expect(seen.size).toBeGreaterThan(0);
  });

  test('published snapshot keeps the template, opening and media of the preview', () => {
    const publishedAt = '2026-12-23T00:00:00.000Z';
    for (const template of TEMPLATES) {
      const preview = previewInvitation(template);
      const published: Invitation = {
        ...preview,
        status: 'published',
        revision: 1,
        publishedAt,
        publishedSnapshot: createSnapshot(preview, preview.slug, 1, publishedAt),
      };
      const live = publicViewOf(published);
      const previewMeta = openingMeta(preview);
      const liveMeta = openingMeta(live);
      const previewLook = previewVisual(preview);
      const liveLook = previewVisual(live);
      expect(live.templateId).toBe(template.id);
      expect(liveMeta.kind).toBe(previewMeta.kind);
      expect(liveMeta.experienceId).toBe(previewMeta.experienceId);
      expect(liveLook.videoId).toBe(previewLook.videoId);
      expect(liveLook.poster).toBe(previewLook.poster);
      expect(liveLook.desktopSrc).toBe(previewLook.desktopSrc);

      const edited: Invitation = {
        ...published,
        content: { ...published.content, firstName: 'DRAFT-ONLY' },
      };
      expect(publicViewOf(edited).content.firstName).toBe(preview.content.firstName);
    }
  });

  test('switching to any template keeps host content, photos and chosen music', () => {
    const base = previewInvitation(TEMPLATES[0]);
    const hostMusic = 'host-chosen-track';
    const customized: Invitation = {
      ...base,
      content: {
        ...base.content,
        firstName: 'Aziza',
        secondName: 'Sardor',
        venue: '«Navro‘z» to‘yxonasi',
        message: 'Hurmatli mehmonlar!',
      },
      design: {
        ...base.design,
        photos: {
          ...base.design.photos,
          cover: '/images/couple.jpg',
          portrait: '/images/florals.jpg',
        },
      },
      music: { ...base.music, trackId: hostMusic, enabled: true },
    };
    for (const template of TEMPLATES) {
      const switched = applyTemplateToInvitation(customized, template);
      expect(switched.templateId).toBe(template.id);
      expect(switched.content.firstName).toBe('Aziza');
      expect(switched.content.secondName).toBe('Sardor');
      expect(switched.content.venue).toBe('«Navro‘z» to‘yxonasi');
      expect(switched.design.photos.cover).toBe('/images/couple.jpg');
      expect(switched.design.photos.portrait).toBe('/images/florals.jpg');
      expect(switched.music.trackId).toBe(hostMusic);
      expect(switched.music.enabled).toBe(true);
    }
  });
});
