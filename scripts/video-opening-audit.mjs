import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import { previewInvitation, resolveTemplatePhoto } from '../src/lib/invitation.ts';
import {
  VIDEO_ASSETS,
  VIDEO_TEMPLATE_CONFIGS,
  VIDEO_TEMPLATE_IDS,
  resolveInvitationVideo,
  resolveScrollFilm,
  resolveVideoTemplateConfig,
} from '../src/lib/designs.ts';
import {
  OPENING_EXPERIENCES,
  resolveOpeningExperience,
} from '../src/lib/opening-experiences.ts';
import { resolveOpening } from '../src/lib/openings.ts';
import { familyOfTemplate } from '../src/lib/templates/families.ts';
import {
  openingMeta,
  previewOpening,
  previewVisual,
} from '../src/lib/templates/preview.ts';

/**
 * Video / opening / preview consistency audit.
 * Run with `bun scripts/video-opening-audit.mjs`.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};
const publicFile = (url) => (url ? path.join(root, 'public', url.replace(/^\//, '')) : '');
const exists = (url) => Boolean(url) && fs.existsSync(publicFile(url));

// 1 — Template catalogue integrity.
const ids = TEMPLATES.map((template) => template.id);
check(new Set(ids).size === ids.length, 'duplicate template ids');
check(TEMPLATES.length === 211, `expected 211 templates, found ${TEMPLATES.length}`);

// 2 — Assets and posters exist, and unrelated videos never share a poster.
check(new Set(VIDEO_TEMPLATE_CONFIGS && Object.keys(VIDEO_TEMPLATE_CONFIGS)).size === VIDEO_TEMPLATE_IDS.length, 'duplicate config keys');
const assetIds = Object.keys(VIDEO_ASSETS);
for (const assetId of assetIds) {
  const asset = VIDEO_ASSETS[assetId];
  check(exists(asset.desktopSrc), `missing desktop video ${asset.desktopSrc}`);
  check(exists(asset.mobileSrc), `missing mobile video ${asset.mobileSrc}`);
  check(exists(asset.desktopPoster), `missing desktop poster ${asset.desktopPoster}`);
  check(exists(asset.mobilePoster), `missing mobile poster ${asset.mobilePoster}`);
}
const posterOwners = new Map();
for (const asset of Object.values(VIDEO_ASSETS)) {
  for (const poster of new Set([asset.desktopPoster, asset.mobilePoster])) {
    const owner = posterOwners.get(poster);
    check(!owner || owner === asset.id, `poster ${poster} shared by ${owner} and ${asset.id}`);
    posterOwners.set(poster, asset.id);
  }
}
check(
  !Object.values(VIDEO_ASSETS).some((asset) => asset.desktopPoster === '/images/cinematic/scene-couple.jpg'),
  'video still uses unrelated scene-couple.jpg poster',
);

// 3 — Explicit mapping is complete, valid and free of hash/layout fallback.
const configEntries = Object.values(VIDEO_TEMPLATE_CONFIGS);
const templateIdSet = new Set(ids);
for (const config of configEntries) {
  check(templateIdSet.has(config.templateId), `video config for unknown template ${config.templateId}`);
  check(VIDEO_TEMPLATE_CONFIGS[config.templateId] === config, `config lookup mismatch ${config.templateId}`);
  check(Boolean(VIDEO_ASSETS[config.videoId]), `unknown video asset ${config.videoId}`);
  check(Boolean(OPENING_EXPERIENCES[config.openingExperience]), `unknown opening experience ${config.openingExperience}`);
  check(config.fallback === 'poster', `unexpected fallback for ${config.templateId}`);
  check(config.scrollFilm !== true, `template ${config.templateId} still requests a duplicate scroll film`);
}
check(configEntries.length === new Set(configEntries.map((config) => config.templateId)).size, 'duplicate video template configs');
const familyTemplates = TEMPLATES.filter((template) => familyOfTemplate(template.id) > 0);
check(familyTemplates.length === 21, `expected 21 film-family templates, found ${familyTemplates.length}`);
const familyAssetByNumber = ['swanGarden', 'starryNight', 'ivoryBotanical', 'blushEnvelope', 'floralBirds', 'pinkOval', 'ivoryArch'];
for (const template of familyTemplates) {
  const config = resolveVideoTemplateConfig(template.id);
  const family = familyOfTemplate(template.id);
  check(Boolean(config), `family template without film config ${template.id}`);
  check(config?.videoId === familyAssetByNumber[family - 1], `family ${family} template ${template.id} mapped to wrong asset`);
}
for (const templateId of ['cinematic-1', 'cinematic-2', 'cinematic-3', 'cinematic-new-2']) {
  check(resolveVideoTemplateConfig(templateId)?.videoId === 'gardenPath', `${templateId} must use gardenPath`);
}
check(resolveVideoTemplateConfig('cinematic-new-1')?.videoId === 'starryNight', 'cinematic-new-1 must use starryNight');
const nonVideoTemplates = TEMPLATES.filter((template) => !resolveVideoTemplateConfig(template.id));
check(nonVideoTemplates.length > 0, 'expected image-based templates');
for (const template of nonVideoTemplates) {
  const invitation = previewInvitation(template);
  const resolved = resolveInvitationVideo(invitation);
  check(!resolved.hasVideo, `non-video template ${template.id} was forced onto a video`);
  check(resolved.source === 'none' && resolved.videoId === null, `non-video template ${template.id} has a video source`);
  check(resolved.playback === 'still', `non-video template ${template.id} should be still`);
}

// 4 — Resolver: template film, host override and disable switch.
for (const config of configEntries) {
  const template = TEMPLATES.find((item) => item.id === config.templateId);
  const invitation = previewInvitation(template);
  const resolved = resolveInvitationVideo(invitation);
  const asset = VIDEO_ASSETS[config.videoId];
  check(resolved.hasVideo && resolved.source === 'template', `${config.templateId} should use its template film`);
  check(resolved.videoId === config.videoId, `${config.templateId} resolved wrong asset`);
  check(resolved.desktopSrc === asset.desktopSrc, `${config.templateId} wrong desktop source`);
  check(resolved.mobileSrc === asset.mobileSrc, `${config.templateId} wrong mobile source`);
  check(resolved.desktopPoster === asset.desktopPoster, `${config.templateId} wrong desktop poster`);
  check(resolved.mobilePoster === asset.mobilePoster, `${config.templateId} wrong mobile poster`);
  check(resolved.composition === config.composition, `${config.templateId} wrong composition`);
  check(resolved.overlay === config.overlay, `${config.templateId} wrong overlay`);
  check(resolved.typography === config.typography, `${config.templateId} wrong typography`);
  check(resolved.playback === config.playback, `${config.templateId} wrong playback`);
  check(resolved.openingExperience === config.openingExperience, `${config.templateId} wrong opening experience`);
  check(resolved.fallbackPoster === resolveTemplatePhoto(invitation, 'cover'), `${config.templateId} fallback poster mismatch`);
  check(resolved.fallbackPoster.length > 0, `${config.templateId} empty fallback poster`);
  check(Boolean(resolved.cardPoster) && exists(resolved.cardPoster), `${config.templateId} card poster missing`);
}
{
  const sample = TEMPLATES.find((template) => resolveVideoTemplateConfig(template.id));
  const base = previewInvitation(sample);
  const disabled = {
    ...base,
    design: { ...base.design, cinematic: { ...(base.design.cinematic ?? {}), enabled: false } },
  };
  check(!resolveInvitationVideo(disabled).hasVideo, 'cinematic.enabled=false must disable the film');
  check(resolveInvitationVideo(disabled).source === 'none', 'disabled film must resolve source none');

  const uploaded = {
    ...base,
    design: { ...base.design, film: { src: '/media/custom-opening.mp4', caption: 'Our film' } },
  };
  const custom = resolveInvitationVideo(uploaded);
  check(custom.hasVideo && custom.source === 'custom', 'uploaded film must become the opening film');
  check(custom.videoId === 'custom', 'uploaded film must win over template film');
  check(custom.desktopSrc === '/media/custom-opening.mp4' && custom.mobileSrc === '/media/custom-opening.mp4', 'uploaded film sources wrong');
  check(custom.playback === 'ambient', 'uploaded opening film must play in the hero');
  check(resolveScrollFilm(uploaded, custom) === null, 'uploaded film must not render again as bottom ScrollFilm');

  const override = {
    ...base,
    design: {
      ...base.design,
      cinematic: { enabled: true, desktopSrc: '/media/desk.mp4', mobileSrc: '/media/mob.mp4', poster: '/posters/garden-path-mobile.jpg' },
    },
  };
  const overridden = resolveInvitationVideo(override);
  check(overridden.source === 'custom' && overridden.desktopSrc === '/media/desk.mp4' && overridden.mobileSrc === '/media/mob.mp4', 'custom cinematic pair not applied');
  check(overridden.desktopPoster === '/posters/garden-path-mobile.jpg', 'custom poster not applied');
  check(resolveScrollFilm(override, overridden) === null, 'custom cinematic film must not render again at bottom');
}
{
  const nonVideo = TEMPLATES.find((template) => !resolveVideoTemplateConfig(template.id));
  const invitation = previewInvitation(nonVideo);
  const withFilm = { ...invitation, design: { ...invitation.design, film: { src: '/media/custom.mp4', caption: '' } } };
  const resolved = resolveInvitationVideo(withFilm);
  check(resolved.hasVideo && resolved.source === 'custom', 'host film on image-based template must open in the hero');
  check(resolved.desktopPoster === resolveTemplatePhoto(withFilm, 'cover'), 'image template fallback poster not used for custom film');
  check(resolveScrollFilm(withFilm, resolved) === null, 'image-based template must not duplicate host film at bottom');
}
for (const template of TEMPLATES) {
  const invitation = previewInvitation(template);
  const withFilm = { ...invitation, design: { ...invitation.design, film: { src: '/media/custom.mp4', caption: '' } } };
  const resolved = resolveInvitationVideo(withFilm);
  check(resolveScrollFilm(withFilm, resolved) === null, `${template.id}: duplicate bottom film allowed`);
}
for (const template of TEMPLATES) {
  const invitation = previewInvitation(template);
  check(resolveScrollFilm(invitation, resolveInvitationVideo(invitation)) === null, `${template.id}: unexpected ScrollFilm block`);
}

// 5 — Opening resolver + experience coverage.
const experienceCounts = {};
for (const template of TEMPLATES) {
  const invitation = previewInvitation(template);
  const experience = resolveOpeningExperience(invitation);
  const opening = resolveOpening(invitation);
  experienceCounts[experience.id] = (experienceCounts[experience.id] ?? 0) + 1;
  check(Boolean(OPENING_EXPERIENCES[experience.id]), `${template.id} experience id not in registry`);
  check(Boolean(experience.label && experience.note && experience.ease && experience.duration > 0), `${template.id} incomplete experience`);
  check(['book', 'envelope', 'curtain', 'floral', 'garden', 'plain'].includes(opening), `${template.id} invalid opening kind`);
  const config = resolveVideoTemplateConfig(template.id);
  if (config) {
    check(experience.id === config.openingExperience, `${template.id} experience differs from video config`);
  }
  const meta = openingMeta(invitation);
  check(meta.kind === opening, `${template.id} openingMeta kind mismatch`);
  check(meta.experienceId === experience.id, `${template.id} openingMeta experience mismatch`);
  check(previewOpening(template).kind === opening, `${template.id} previewOpening mismatch`);
  check(previewOpening(template).experienceId === experience.id, `${template.id} previewOpening experience mismatch`);
}
check(Object.keys(experienceCounts).length >= 8, `expected opening variety (>=8 experiences), got ${Object.keys(experienceCounts).length}`);
check((experienceCounts.book ?? 0) > 0 && (experienceCounts.envelope ?? 0) > 0, '3D opening experiences missing');

// 6 — Gallery / detail / editor / public consistency.
for (const template of TEMPLATES) {
  const preview = previewVisual(previewInvitation(template));
  const direct = resolveInvitationVideo(previewInvitation(template));
  check(preview.hasVideo === direct.hasVideo, `${template.id}: preview/public hasVideo mismatch`);
  check(preview.videoId === direct.videoId, `${template.id}: preview/public videoId mismatch`);
  check(preview.source === direct.source, `${template.id}: preview/public source mismatch`);
  check(preview.composition === direct.composition, `${template.id}: preview/public composition mismatch`);
  check(preview.desktopSrc === direct.desktopSrc && preview.mobileSrc === direct.mobileSrc, `${template.id}: preview/public sources mismatch`);
  check(preview.desktopPoster === direct.desktopPoster && preview.mobilePoster === direct.mobilePoster, `${template.id}: preview/public posters mismatch`);
  check(preview.poster === preview.cardPoster, `${template.id}: preview card poster mismatch`);
  check(preview.familyPoster === (direct.source === 'template'), `${template.id}: familyPoster flag mismatch`);
  // Changing guest content must not change the visual mapping.
  const publishedLike = previewInvitation(template);
  publishedLike.content = { ...publishedLike.content, firstName: 'Guest', secondName: 'Name', venue: 'Another venue' };
  const after = resolveInvitationVideo(publishedLike);
  check(after.videoId === direct.videoId && after.desktopSrc === direct.desktopSrc, `${template.id}: content change altered visual mapping`);
  // Missing asset fallback: a custom film with no poster resolves to the template photo.
  const bare = publishedLike;
  const customBare = {
    ...bare,
    design: { ...bare.design, film: { src: '/media/missing.mp4', caption: '' }, cinematic: { enabled: true } },
  };
  const bareVisual = resolveInvitationVideo(customBare);
  check(Boolean(bareVisual.desktopPoster), `${template.id}: no fallback poster for custom film`);
  check(bareVisual.desktopPoster === resolveTemplatePhoto(customBare, 'cover'), `${template.id}: custom film fallback poster wrong`);
}

console.log('Video / opening / preview audit');
console.log(`  templates: ${TEMPLATES.length}`);
console.log(`  video templates: ${configEntries.length} (${familyTemplates.length} family + 5 cinematic)`);
console.log(`  image-based templates: ${nonVideoTemplates.length}`);
console.log(`  video assets: ${assetIds.length}`);
console.log(`  opening experiences used: ${Object.entries(experienceCounts).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id}=${n}`).join(', ')}`);

if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nPASS — mapping, resolver, opening, fallback and duplicate-video checks passed.');
