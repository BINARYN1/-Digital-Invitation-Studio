import { describe, expect, test } from 'bun:test';
import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import { resolveInvitationVideo, resolveScrollFilm } from '../src/lib/designs.ts';
import { resolveOpeningExperience } from '../src/lib/opening-experiences.ts';
import { previewInvitation } from '../src/lib/invitation.ts';
import { applyTemplateToInvitation } from '../src/lib/invitation.ts';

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
