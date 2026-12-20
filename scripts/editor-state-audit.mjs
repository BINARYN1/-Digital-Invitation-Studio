import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import {
  applyTemplateToInvitation,
  createInvitation,
  previewInvitation,
} from '../src/lib/invitation.ts';
import { recommendedTrackFor } from '../src/lib/music.ts';
import { resolveInvitationVideo, resolveScrollFilm } from '../src/lib/designs.ts';
import { previewVisual } from '../src/lib/templates/preview.ts';

/**
 * Editor state + template switching audit.
 * Run with `bun scripts/editor-state-audit.mjs`.
 */
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

const sourceTemplate = TEMPLATES.find((template) => template.id === 'video-wedding-2');
const targetTemplate = TEMPLATES.find((template) => template.id === 'cinematic-2');
check(Boolean(sourceTemplate && targetTemplate), 'sample templates missing');

if (sourceTemplate && targetTemplate) {
  const base = createInvitation(sourceTemplate);
  const edited = {
    ...base,
    title: 'Aziza va Sardor — to‘y',
    content: {
      ...base.content,
      firstName: 'Aziza',
      secondName: 'Sardor',
      dateISO: '2027-06-12',
      timeText: '18:30',
      venue: 'Navro‘z to‘yxonasi',
      address: 'Toshkent, Amir Temur 1',
      message: 'Bizning baxtli kunimizga tashrif buyuring.',
      gallery: ['data:image/png;base64,AAAA'],
    },
    design: {
      ...base.design,
      photos: {
        cover: 'data:image/png;base64,COVER',
        portrait: 'data:image/png;base64,PORTRAIT',
        secondary: '',
      },
      film: { src: '/media/phones/phone4.mp4', caption: 'Bizning filmimiz' },
      cinematic: { enabled: true, poster: '/posters/blush-envelope.jpg' },
      custom: {
        textScale: 'lg',
        align: 'left',
        opening: 'envelope',
        countdown: false,
        decorations: [{ id: 'd1', kind: 'heart', x: 0.5, y: 0.2, scale: 1, rotation: 0 }],
      },
      sections: [
        { id: 'letter', enabled: true },
        { id: 'date', enabled: true },
        { id: 'rsvp', enabled: true },
      ],
    },
    music: { trackId: 'custom-track', volume: 0.7, enabled: true },
    guests: [{ id: 'g1', name: 'Mehmon', token: 'tok', group: 'oilaviy', seats: 2, createdAt: base.createdAt }],
    rsvps: [{ id: 'r1', guestId: 'g1', name: 'Mehmon', attending: 'yes', seats: 2, createdAt: base.createdAt }],
    views: [{ at: base.createdAt, source: 'link' }],
    updatedAt: '2020-01-01T00:00:00.000Z',
  };

  const switched = applyTemplateToInvitation(edited, targetTemplate);
  check(switched.templateId === targetTemplate.id, 'templateId not switched');
  check(switched.design.layout === targetTemplate.layout, 'layout not switched');
  check(switched.design.palette.id === targetTemplate.palette.id, 'palette not switched');
  check(switched.design.font === targetTemplate.font, 'font not switched');
  check(switched.threeD === targetTemplate.threeD, 'threeD not switched');
  check(switched.content.firstName === 'Aziza' && switched.content.secondName === 'Sardor', 'names lost on template switch');
  check(switched.content.dateISO === '2027-06-12' && switched.content.timeText === '18:30', 'date/time lost on template switch');
  check(switched.content.venue === 'Navro‘z to‘yxonasi' && switched.content.address === 'Toshkent, Amir Temur 1', 'venue/address lost');
  check(switched.content.message === edited.content.message, 'message lost');
  check(switched.content.gallery.length === 1 && switched.content.gallery[0] === edited.content.gallery[0], 'gallery lost');
  check(switched.design.photos.cover === 'data:image/png;base64,COVER', 'cover photo lost');
  check(switched.design.photos.portrait === 'data:image/png;base64,PORTRAIT', 'portrait photo lost');
  check(switched.design.photos.secondary === '', 'empty photo key not reset safely');
  check(switched.design.film?.src === '/media/phones/phone4.mp4', 'uploaded film lost');
  check(switched.design.film?.caption === 'Bizning filmimiz', 'film caption lost');
  check(switched.design.cinematic?.poster === '/posters/blush-envelope.jpg', 'cinematic override lost');
  check(switched.design.custom?.textScale === 'lg' && switched.design.custom?.align === 'left', 'custom controls lost');
  check(switched.design.custom?.opening === 'envelope', 'custom opening lost');
  check(switched.design.custom?.countdown === false, 'countdown setting lost');
  check(switched.design.custom?.decorations?.length === 1, 'decorations lost');
  check(switched.design.sections?.length === 3, 'explicit section order lost');
  check(switched.music.trackId === 'custom-track' && switched.music.volume === 0.7, 'host music choice lost');
  check(switched.guests.length === 1 && switched.rsvps.length === 1 && switched.views.length === 1, 'guests/rsvps/views lost');
  check(switched.id === edited.id && switched.slug === edited.slug, 'invitation identity changed');
  check(switched.updatedAt !== edited.updatedAt, 'updatedAt not refreshed');

  // The uploaded film must become the opening hero film, never a bottom duplicate.
  const visual = resolveInvitationVideo(switched);
  check(visual.hasVideo && visual.source === 'custom', 'uploaded film not used as opening film after switch');
  check(visual.desktopSrc === '/media/phones/phone4.mp4', 'uploaded film source wrong after switch');
  check(resolveScrollFilm(switched, visual) === null, 'uploaded film duplicated at bottom after switch');
  const preview = previewVisual(switched);
  check(preview.videoId === visual.videoId && preview.source === visual.source, 'preview/public mismatch after switch');

  // Default music follows the new template when the host did not choose a track.
  const fresh = createInvitation(sourceTemplate);
  const freshSwitched = applyTemplateToInvitation(fresh, targetTemplate);
  check(
    freshSwitched.music.trackId === recommendedTrackFor(targetTemplate.id),
    'default music did not follow the new template',
  );

  // Switching from every template to every other template must keep content.
  for (const from of TEMPLATES) {
    const inv = createInvitation(from);
    inv.content.firstName = 'Test';
    inv.content.gallery = ['data:image/png;base64,G'];
    inv.design.film = { src: '/media/custom.mp4', caption: 'c' };
    for (const to of TEMPLATES) {
      const next = applyTemplateToInvitation(inv, to);
      if (next.content.firstName !== 'Test' || next.content.gallery.length !== 1) {
        failures.push(`content lost switching ${from.id} -> ${to.id}`);
        break;
      }
      if (next.design.film?.src !== '/media/custom.mp4') {
        failures.push(`film lost switching ${from.id} -> ${to.id}`);
        break;
      }
      if (next.templateId !== to.id || next.design.layout !== to.layout) {
        failures.push(`template not applied switching ${from.id} -> ${to.id}`);
        break;
      }
    }
  }
}

// Preview invitations are safe for every template and never throw.
for (const template of TEMPLATES) {
  try {
    const preview = previewInvitation(template);
    check(preview.templateId === template.id, `${template.id}: preview template id mismatch`);
    check(preview.status === 'draft', `${template.id}: preview should be a draft`);
    check(Boolean(preview.slug), `${template.id}: preview slug missing`);
  } catch (error) {
    failures.push(`${template.id}: previewInvitation threw ${String(error)}`);
  }
}

console.log('Editor state audit');
console.log(`  templates checked for switching: ${TEMPLATES.length} x ${TEMPLATES.length} pairs`);
console.log('  preserved: content, gallery, uploaded photos, film, cinematic, custom controls, sections, guests, RSVPs, views, host music');

if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}):`);
  for (const failure of failures.slice(0, 40)) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nPASS — template switching keeps host content and the uploaded film stays in the opening hero.');
