import type { Invitation, InvitationDesign, LayoutId, SectionConfig, SectionId } from '../types';
import { recipeForTemplateId } from './identity';

/**
 * Template blueprint — the page recipe of a template, kept out of the React
 * tree so a new template is a data entry, not a component.
 *
 * A blueprint answers three questions without touching JSX:
 *   1. which blocks exist on the guest page,
 *   2. in what order that composition reads them (each layout leads with a
 *      different block — this is structure, not a recolour),
 *   3. which of them the host switched off in the editor.
 *
 * Adding template #101 only needs a seed in `catalog.ts` and an entry in
 * `LAYOUT_SECTIONS` (or none at all — unknown layouts fall back to the classic
 * reading order).
 */

export interface SectionMeta {
  id: SectionId;
  label: string;
  description: string;
  defaultOn: boolean;
}

export const SECTION_LIBRARY: SectionMeta[] = [
  {
    id: 'letter',
    label: 'Taklif maktubi',
    description: 'Mehmon nomi, taklif matni va mezbonlar oilalari.',
    defaultOn: true,
  },
  {
    id: 'date',
    label: 'Sana va sanoq',
    description: 'Kalendar, countdown, dress code va «kalendarga qo‘shish».',
    defaultOn: true,
  },
  {
    id: 'program',
    label: 'Kecha dasturi',
    description: 'Bosqichlar ro‘yxati (bo‘sh bo‘lsa ko‘rinmaydi).',
    defaultOn: true,
  },
  {
    id: 'venue',
    label: 'To‘y manzili',
    description: 'Zal surati, manzil, xarita va nusxalash.',
    defaultOn: true,
  },
  {
    id: 'gift',
    label: 'To‘yona',
    description: 'Karta raqami — faqat kiritilgan bo‘lsa ko‘rinadi.',
    defaultOn: true,
  },
  {
    id: 'film',
    label: 'Video (scroll)',
    description: 'Ekranda ko‘ringanda o‘ynaydigan, scroll to‘xtasa pauza bo‘ladigan film.',
    defaultOn: false,
  },
  {
    id: 'rsvp',
    label: 'RSVP',
    description: 'Javob formasi va sahifadagi RSVP tugmasi.',
    defaultOn: true,
  },
];

const FALLBACK_ORDER: SectionId[] = ['letter', 'date', 'program', 'venue', 'gift', 'film', 'rsvp'];

/**
 * Per-composition reading order. The differences are deliberate: a programme
 * timeline opens with the schedule, a poster opens with the date, a photo
 * overlay opens with the room before the letter.
 */
export const LAYOUT_SECTIONS: Record<LayoutId, SectionId[]> = {
  'classic-frame': ['letter', 'date', 'program', 'venue', 'gift', 'rsvp'],
  'editorial-split': ['letter', 'date', 'venue', 'program', 'gift', 'rsvp'],
  'photo-overlay': ['venue', 'date', 'letter', 'program', 'gift', 'rsvp'],
  'minimal-type': ['date', 'letter', 'program', 'venue', 'gift', 'rsvp'],
  'floral-arch': ['letter', 'venue', 'date', 'program', 'gift', 'rsvp'],
  'program-timeline': ['program', 'date', 'letter', 'venue', 'gift', 'rsvp'],
  'duotone-band': ['date', 'program', 'letter', 'venue', 'gift', 'rsvp'],
  letterpress: ['letter', 'program', 'date', 'venue', 'gift', 'rsvp'],
  'night-gold': ['date', 'letter', 'venue', 'program', 'gift', 'rsvp'],
  'grid-poster': ['date', 'program', 'venue', 'letter', 'gift', 'rsvp'],
  'card-qr': ['date', 'venue', 'letter', 'program', 'gift', 'rsvp'],
  ribbon: ['letter', 'date', 'program', 'venue', 'gift', 'rsvp'],
  'mosaic-collage': ['venue', 'letter', 'date', 'program', 'gift', 'rsvp'],
  'vertical-spine': ['date', 'letter', 'venue', 'program', 'gift', 'rsvp'],
  'ticket-stub': ['date', 'venue', 'program', 'letter', 'gift', 'rsvp'],
  'index-list': ['letter', 'program', 'date', 'venue', 'gift', 'rsvp'],
};

export function sectionMeta(id: SectionId): SectionMeta {
  return SECTION_LIBRARY.find((section) => section.id === id) ?? SECTION_LIBRARY[0];
}

function orderFor(layout: LayoutId, templateId?: string): SectionId[] {
  let order = LAYOUT_SECTIONS[layout] ?? FALLBACK_ORDER;
  if (!order.includes('film')) {
    // Optional blocks the template predates sit before RSVP, not after it.
    const rsvpIndex = order.indexOf('rsvp');
    order = rsvpIndex < 0
      ? [...order, 'film']
      : [...order.slice(0, rsvpIndex), 'film', ...order.slice(rsvpIndex)];
  }
  // Each template has its own reading order: the recipe rotates the movable
  // content blocks while film and RSVP keep their fixed end slots.
  const shift = templateId ? recipeForTemplateId(templateId, layout)?.orderShift ?? 0 : 0;
  if (shift > 0) {
    const movable = order.filter((id) => id !== 'rsvp' && id !== 'film');
    if (movable.length > 1) {
      const offset = shift % movable.length;
      const rotated = [...movable.slice(offset), ...movable.slice(0, offset)];
      let cursor = 0;
      order = order.map((id) =>
        id === 'rsvp' || id === 'film' ? id : rotated[cursor++],
      );
    }
  }
  return order;
}

/**
 * Merges what is stored with what the template defines: stored order wins,
 * unknown ids are dropped, sections added after the invitation was created are
 * appended so an old project never loses a block.
 */
export function normalizeSections(
  layout: LayoutId,
  stored?: SectionConfig[] | null,
  templateId?: string,
): SectionConfig[] {
  const order = orderFor(layout, templateId);
  const valid = (stored ?? []).filter((entry) =>
    SECTION_LIBRARY.some((section) => section.id === entry.id),
  );
  const seen = new Set<SectionId>();
  const merged: SectionConfig[] = [];
  for (const entry of valid) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    merged.push({ id: entry.id, enabled: entry.enabled });
  }
  for (const id of order) {
    if (seen.has(id)) continue;
    seen.add(id);
    // A block the template never had (e.g. the scroll film) keeps its own
    // default instead of silently switching itself on for every project.
    merged.push({ id, enabled: sectionMeta(id).defaultOn });
  }
  return merged;
}

export function sectionsOf(design: InvitationDesign, templateId?: string): SectionConfig[] {
  return normalizeSections(design.layout, design.sections, templateId);
}

export interface PlannedSection extends SectionMeta {
  enabled: boolean;
}

/** The guest page plan: metadata + host's choice, in the template's order. */
export function sectionPlan(invitation: Invitation): PlannedSection[] {
  return sectionsOf(invitation.design, invitation.templateId).map((entry) => ({
    ...sectionMeta(entry.id),
    enabled: entry.enabled,
  }));
}

/** Moves a section one slot up (-1) or down (+1); no-op at the edges. */
export function moveSection(
  list: SectionConfig[],
  id: SectionId,
  direction: -1 | 1,
): SectionConfig[] {
  const index = list.findIndex((entry) => entry.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

/**
 * Drag-and-drop reorder: moves `fromId` to the slot of `toId`. Used by the
 * editor (pointer and keyboard both end up calling this same function).
 */
export function reorderSections(
  list: SectionConfig[],
  fromId: SectionId,
  toId: SectionId,
): SectionConfig[] {
  if (fromId === toId) return list;
  const from = list.findIndex((entry) => entry.id === fromId);
  const to = list.findIndex((entry) => entry.id === toId);
  if (from < 0 || to < 0) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function toggleSection(list: SectionConfig[], id: SectionId): SectionConfig[] {
  return list.map((entry) => (entry.id === id ? { ...entry, enabled: !entry.enabled } : entry));
}
