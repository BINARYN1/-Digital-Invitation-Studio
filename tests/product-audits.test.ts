import { describe, expect, test } from 'bun:test';
import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import { resolveInvitationVideo, resolveScrollFilm } from '../src/lib/designs.ts';
import { resolveOpeningExperience } from '../src/lib/opening-experiences.ts';
import { previewInvitation } from '../src/lib/invitation.ts';
import { applyTemplateToInvitation } from '../src/lib/invitation.ts';
import {
  computeFunnel,
  sanitizeAnalyticsProps,
  segmentSession,
  summarizeSegments,
  type ProductEventRecord,
} from '../src/lib/product-analytics.ts';
import { assignExperiment } from '../src/lib/experiments.ts';

describe('template registry', () => {
  test('has 211 templates', () => {
    expect(TEMPLATES.length).toBe(211);
  });

  test('template ids are unique', () => {
    const ids = TEMPLATES.map((template) => template.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every template resolves an opening experience', () => {
    for (const template of TEMPLATES) {
      const invitation = previewInvitation(template);
      const experience = resolveOpeningExperience(invitation);
      expect(experience.id).toBeTruthy();
    }
  });
});

describe('video mapping', () => {
  test('video templates have one mapped hero film', () => {
    const videoTemplates = TEMPLATES.filter((template) => {
      const invitation = previewInvitation(template);
      return resolveInvitationVideo(invitation).hasVideo;
    });
    expect(videoTemplates.length).toBe(26);

    for (const template of videoTemplates) {
      const invitation = previewInvitation(template);
      const video = resolveInvitationVideo(invitation);
      expect(video.videoId).toBeTruthy();
      expect(video.desktopPoster).toBeTruthy();
      expect(video.composition).toBeTruthy();
    }
  });

  test('image templates have no video', () => {
    const imageTemplates = TEMPLATES.filter((template) => {
      const invitation = previewInvitation(template);
      return !resolveInvitationVideo(invitation).hasVideo;
    });
    expect(imageTemplates.length).toBe(185);

    for (const template of imageTemplates) {
      const invitation = previewInvitation(template);
      expect(resolveInvitationVideo(invitation).hasVideo).toBe(false);
      expect(resolveScrollFilm(invitation)).toBeNull();
    }
  });
});

describe('product analytics privacy and funnel', () => {
  test('drops sensitive keys and unknown values', () => {
    const clean = sanitizeAnalyticsProps({
      templateId: 'nikoh-zarafshon',
      // @ts-expect-error keys outside the whitelist must never be recorded
      email: 'guest@example.com',
      // @ts-expect-error keys outside the whitelist must never be recorded
      message: 'private note',
      // @ts-expect-error keys outside the whitelist must never be recorded
      token: 'secret-token',
      value: 'x'.repeat(200),
      category: 'nikoh',
      kind: undefined,
      route: 'catalog',
    });
    expect(clean).toEqual({
      templateId: 'nikoh-zarafshon',
      value: 'x'.repeat(48),
      category: 'nikoh',
      route: 'catalog',
    });
  });

  test('computes funnel steps and drop-offs per session', () => {
    const at = '2026-12-21T10:00:00.000Z';
    const events: ProductEventRecord[] = [
      // Session A: visits, browses, selects, edits, publishes.
      { event: 'home_visit', at, session: 's1' },
      { event: 'catalog_visit', at, session: 's1' },
      { event: 'template_preview', at, session: 's1' },
      { event: 'template_selected', at, session: 's1' },
      { event: 'editor_opened', at, session: 's1' },
      { event: 'edit_started', at, session: 's1' },
      { event: 'preview_generated', at, session: 's1' },
      { event: 'publish_attempted', at, session: 's1' },
      { event: 'publish_completed', at, session: 's1' },
      { event: 'share_action', at, session: 's1' },
      // Session B: leaves on the homepage.
      { event: 'home_visit', at, session: 's2' },
      // Session C: browses only.
      { event: 'home_visit', at, session: 's3' },
      { event: 'catalog_visit', at, session: 's3' },
      { event: 'template_preview', at, session: 's3' },
    ];
    const funnel = computeFunnel(events);
    expect(funnel.totalSessions).toBe(3);
    const byId = Object.fromEntries(funnel.steps.map((step) => [step.id, step.sessions]));
    expect(byId.visited).toBe(3);
    expect(byId.browsed_catalog).toBe(2);
    expect(byId.previewed_template).toBe(2);
    expect(byId.selected_template).toBe(1);
    expect(byId.published).toBe(1);
    expect(byId.shared).toBe(1);
    const selected = funnel.steps.find((step) => step.id === 'selected_template');
    expect(selected?.dropped).toBe(1);
    expect(selected?.rate).toBeCloseTo(1 / 3, 5);

    const segments = summarizeSegments(events);
    expect(segments.counts).toEqual({
      left_immediately: 1,
      browsed_only: 1,
      selected_only: 0,
      edited_not_published: 0,
      published: 1,
    });
    expect(segmentSession(new Set(['template_selected']))).toBe('selected_only');
    expect(segmentSession(new Set(['edit_started']))).toBe('edited_not_published');
  });
});

describe('experiment assignment', () => {
  test('is disabled by default and deterministic when enabled', () => {
    const experiment = {
      id: 'home_cta_label',
      variants: [
        { id: 'control', weight: 1 },
        { id: 'short', weight: 1 },
      ],
    } as const;
    expect(assignExperiment(experiment, 'v_abc', false)).toBeNull();
    const first = assignExperiment(experiment, 'v_abc', true);
    expect(first === 'control' || first === 'short').toBe(true);
    expect(assignExperiment(experiment, 'v_abc', true)).toBe(first);

    const counts: Record<string, number> = { control: 0, short: 0 };
    for (let index = 0; index < 400; index += 1) {
      const variant = assignExperiment(experiment, `v_${index}`, true);
      if (variant) counts[variant] += 1;
    }
    // Both variants must receive a meaningful share of sessions.
    expect(counts.control).toBeGreaterThan(80);
    expect(counts.short).toBeGreaterThan(80);
  });
});

describe('editor template switching', () => {
  test('preserves host content and film', () => {
    const source = previewInvitation(TEMPLATES[0]);
    const targetTemplate = TEMPLATES[10];
    const switched = applyTemplateToInvitation(source, targetTemplate);

    expect(switched.content.title).toBe(source.content.title);
    expect(switched.film).toEqual(source.film);
    expect(switched.templateId).toBe(targetTemplate.id);
  });
});
