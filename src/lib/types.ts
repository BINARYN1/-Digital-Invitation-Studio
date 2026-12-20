/**
 * Domain model for the invitation studio.
 * Everything the platform persists is described here so storage adapters can be
 * swapped (local workspace today, a hosted database later) without touching UI code.
 */

export type CategoryId =
  | 'nikoh'
  | 'fotiha'
  | 'qiz-uzatish'
  | 'sunnat'
  | 'beshik'
  | 'tugilgan-kun'
  | 'yubiley'
  | 'bitiruv'
  | 'nahor-oshi'
  | 'korporativ'
  | 'boshqa';

export interface Category {
  id: string;
  name: string;
  /** Short latin caption used in dense UI. */
  latin: string;
  description: string;
  /** Display order. */
  order: number;
}

export type LayoutId =
  | 'classic-frame'
  | 'editorial-split'
  | 'photo-overlay'
  | 'minimal-type'
  | 'floral-arch'
  | 'program-timeline'
  | 'duotone-band'
  | 'letterpress'
  | 'night-gold'
  | 'grid-poster'
  | 'card-qr'
  | 'ribbon'
  | 'mosaic-collage'
  | 'vertical-spine'
  | 'ticket-stub'
  | 'index-list';

export type DisplayFontId = 'cormorant' | 'jost' | 'inter';

export type DesignStyleId =
  | 'botanical'
  | 'vintage'
  | 'editorial'
  | 'cinematic'
  | 'minimal'
  | 'floral'
  | 'classical'
  | 'architectural'
  | 'romantic'
  | 'cultural'
  | 'dark-romance'
  | 'hand-painted'
  | 'shapes-editorial'
  | 'uzbek-heritage'
  | 'royal-palace'
  | 'storytelling'
  | 'typography-first'
  | 'four-seasons'
  | 'pressed-flowers'
  | 'wax-stationery'
  | 'luxury-packaging';

export interface Palette {
  id: string;
  name: string;
  /** Page background. */
  paper: string;
  /** Primary text. */
  ink: string;
  /** Secondary text. */
  muted: string;
  /** Hairlines and rules. */
  line: string;
  /** Accent for monograms, buttons, ornaments. */
  accent: string;
  /** Cards and inset panels. */
  surface: string;
  /** True when the palette is intended to be read as a dark composition. */
  dark: boolean;
}

export type PhotoKey = 'cover' | 'portrait' | 'secondary';

export interface Template {
  id: string;
  name: string;
  category: CategoryId;
  layout: LayoutId;
  palette: Palette;
  font: DisplayFontId;
  /** Default imagery shipped with the template. */
  photo: PhotoKey;
  /** Short editorial description shown in the catalogue. */
  description: string;
  /** Distinctive traits, used for filtering and copy. */
  traits: string[];
  /** Templates that use real 3D presentation. */
  threeD: ThreeDMode;
  /** Design movement. Missing means "derive it from palette and layout". */
  style?: DesignStyleId;
  /** Curated pick: shown in the catalogue's featured rail. */
  featured?: boolean;
  createdAt: string;
  /** Admin can hide a template from the catalogue without deleting it. */
  archived?: boolean;
}

export type ThreeDMode = 'envelope' | 'book' | 'none';

export interface QuizQuestion {
  id: string;
  text: string;
  /** Two to four answers; each one is a printable line on the TV screen. */
  options: string[];
}

/**
 * The four-question warm-up of the interactive story templates. It lives on
 * the invitation content so the host edits it beside the invitation text and
 * it travels with the published record.
 */
export interface QuizConfig {
  enabled: boolean;
  intro: string;
  questions: QuizQuestion[];
  resultTitle: string;
  resultNote: string;
}

export interface ProgramItem {
  id: string;
  /** Free-form day label, e.g. "1-kun" or an ISO date. */
  day?: string;
  /** Optional icon key shown beside the step. */
  icon?: string;
  time: string;
  /** End time, optional. */
  endTime?: string;
  title: string;
  note?: string;
  /** Links this step to one of `content.venues`. */
  venueId?: string;
}

export interface EventVenue {
  id: string;
  name: string;
  address: string;
  /** Decimal latitude, when known. */
  lat?: number;
  /** Decimal longitude, when known. */
  lng?: number;
  /** Optional safe https map URL override. */
  mapUrl?: string;
  notes?: string;
}

export interface InvitationContent {
  eventTitle: string;
  /** Primary name(s). For weddings: the couple. */
  firstName: string;
  secondName: string;
  /** Parents, shown in the smaller typographic block. */
  firstParents: string;
  secondParents: string;
  /** ISO date, `YYYY-MM-DD`. */
  dateISO: string;
  timeText: string;
  venue: string;
  address: string;
  venues?: EventVenue[];
  timeZone?: string;
  message: string;
  dressCode: string;
  program: ProgramItem[];
  contacts: { id: string; name: string; phone: string }[];
  /** Optional pre-translated messages. Empty means "not provided". */
  messageRu: string;
  messageEn: string;
  /**
   * Digital gift envelope ("to'yona"). Every field is optional and an empty
   * card number hides the whole section — a host who does not want gifts is
   * never shown one.
   */
  giftHolder?: string;
  giftCard?: string;
  giftNote?: string;
  /** Ceremony line, shown under the date when filled. */
  ceremony?: string;
  /** Reception line, shown under the ceremony. */
  reception?: string;
  /** Closing words of the invitation. */
  closing?: string;
  /** Extra photos, shown as a gallery. Data URLs or https links. */
  gallery?: string[];
  /** Optional interactive questionnaire (Vintage Television template). */
  quiz?: QuizConfig;
}

/**
 * The cinematic scroll hero. Every field falls back to the studio's universal
 * film, so an invitation needs no configuration to open with the experience,
 * and a host can still point it at their own footage.
 */
export interface CinematicConfig {
  enabled: boolean;
  /** 16:9 rendition for laptops and large screens. */
  desktopSrc: string;
  /** 9:16 rendition for phones. */
  mobileSrc: string;
  /** Frame shown before metadata arrives and whenever playback is unavailable. */
  poster: string;
  /** Destination of the "Manzil" button; derived from venue + address when empty. */
  mapUrl?: string;
  /** Label of the confirmation button in the hero. */
  rsvpLabel?: string;
}

export type OpeningKind = 'book' | 'envelope' | 'curtain' | 'floral' | 'garden' | 'plain';

export type TextScale = 'compact' | 'base' | 'large';
export type TextAlignChoice = 'template' | 'center' | 'left';
export type SpacingScale = 'tight' | 'cozy' | 'airy';
export type BorderStyleChoice = 'template' | 'none' | 'hairline' | 'double';
export type ImagePosition = 'top' | 'center' | 'bottom';
export type MotionLevel = 'full' | 'subtle' | 'none';

/** Decorative elements the host can place on the invitation canvas. */
export type DecorKind = 'flower' | 'leaf' | 'star' | 'heart' | 'ring' | 'butterfly';

export interface DecorationItem {
  id: string;
  kind: DecorKind;
  /** Position in percent of the 820×1180 canvas. */
  x: number;
  y: number;
  scale: number;
  rotation: number;
  locked: boolean;
  zIndex: number;
}

/**
 * Bounded art-direction controls. Every value is a named choice from a short
 * list, never a free number: the host can steer the template inside its own
 * identity, but cannot break the composition.
 */
export interface DesignCustomization {
  textScale?: TextScale;
  align?: TextAlignChoice;
  spacing?: SpacingScale;
  border?: BorderStyleChoice;
  imagePosition?: ImagePosition;
  motion?: MotionLevel;
  /** Show the countdown; hidden when the date is too far or not fixed yet. */
  countdown?: boolean;
  /** Which opening experience the guest sees. */
  opening?: OpeningKind | 'auto';
  /** Image focal point (-1..1) and zoom used by the cover photo. */
  imageFocalX?: number;
  imageFocalY?: number;
  imageZoom?: number;
  /** Canvas background override. */
  backgroundMode?: 'template' | 'color' | 'image';
  backgroundColor?: string;
  backgroundImage?: string;
  /** Vertical shift of the title block, in percent of canvas height. */
  titleOffset?: number;
  /** Decorative elements placed by the host. */
  decorations?: DecorationItem[];
  /** Saved personalization snapshots are stored under this name when exported. */
  personalizationName?: string;
}

export interface InvitationDesign {
  layout: LayoutId;
  palette: Palette;
  font: DisplayFontId;
  /** Uploaded data URLs, empty string when the template default is used. */
  photos: Record<PhotoKey, string>;
  /** Show decorative motif (rings, floral rule) where the layout supports it. */
  ornament: boolean;
  /**
   * Guest-page sections in reading order. Missing means "use the template's
   * own order" — older invitations keep opening exactly as they did.
   */
  sections?: SectionConfig[];
  /**
   * Optional scroll-controlled film. Empty `src` hides the whole block, so a
   * host who has no video never sees an empty frame.
   */
  film?: FilmConfig;
  /**
   * Partial overrides for the cinematic hero; omitted fields use the universal
   * film. `enabled: false` keeps the plain editorial cover.
   */
  cinematic?: Partial<CinematicConfig>;
  /** Optional bounded styling choices made in the editor. */
  custom?: DesignCustomization;
}

export interface FilmConfig {
  /** Direct .mp4/.webm URL. Uploaded files are not stored in localStorage. */
  src: string;
  /** Free caption shown under the frame. */
  caption: string;
}

/** The addressable blocks of the guest-facing page. */
export type SectionId = 'letter' | 'date' | 'program' | 'venue' | 'gift' | 'film' | 'rsvp';

export interface SectionConfig {
  id: SectionId;
  enabled: boolean;
}

export interface MusicSelection {
  trackId: string | null;
  volume: number;
  enabled: boolean;
}

export interface Guest {
  id: string;
  name: string;
  token: string;
  group: string;
  seats: number;
  createdAt: string;
  /** Set when the host marks the guest as arrived at the venue. */
  checkedInAt?: string | null;
  /** UUID of the same guest in the hosted database, when synced. */
  remoteId?: string;
}

export type RsvpAnswer = 'yes' | 'no' | 'maybe';

export interface Rsvp {
  id: string;
  invitationId: string;
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
  createdAt: string;
}

export interface ViewRecord {
  id: string;
  at: string;
  /** Coarse device class only — no IP address, no user agent string. */
  device: 'mobile' | 'tablet' | 'desktop';
  /** Set only when the visitor arrived through a personal guest link. */
  guestId: string | null;
  /**
   * Random per-session id (sessionStorage) so repeat views in one visit count
   * once. Not a fingerprint and not shared across sites.
   */
  visitorId?: string;
}

export type InvitationStatus = 'draft' | 'published';

/**
 * The last published copy of an invitation. The public page shows this copy,
 * while the editor keeps working on the newer draft fields. Re-publishing
 * replaces the snapshot and increments the version.
 */
export interface InvitationSnapshot {
  title: string;
  slug: string;
  /** Template selected at publish time, so the public page keeps its identity. */
  templateId?: string;
  content: InvitationContent;
  design: InvitationDesign;
  music: MusicSelection;
  threeD: ThreeDMode;
  version: number;
  publishedAt: string;
}

/** Short public version record shown in the editor. */
export interface InvitationVersion {
  version: number;
  publishedAt: string;
  title: string;
  slug: string;
}

export interface Invitation {
  id: string;
  /** UUID of the same invitation in Supabase, once it has been synced. */
  remoteId?: string;
  slug: string;
  templateId: string;
  title: string;
  status: InvitationStatus;
  content: InvitationContent;
  design: InvitationDesign;
  music: MusicSelection;
  threeD: ThreeDMode;
  guests: Guest[];
  rsvps: Rsvp[];
  views: ViewRecord[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  /** Latest published copy; absent for a never-published draft. */
  publishedSnapshot?: InvitationSnapshot;
  /** Last published version number (1 for the first publish). */
  revision?: number;
  /** Short history of published versions, newest last. */
  versions?: InvitationVersion[];
  /** Local archive time. Archived projects stay on the device and out of the main list. */
  archivedAt?: string | null;
}

export interface WorkspaceProfile {
  name: string;
  email: string;
  phone: string;
  /** Avatar image: a `media:<id>` library ref, an https URL, or empty for initials. */
  avatar?: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type AccountLanguage = 'uz' | 'ru' | 'en';

export interface NotificationPreferences {
  /** Browser notifications (Notification API); off until the user allows it. */
  browser: boolean;
  /** Email preferences, stored in the profile; delivery needs a mail worker. */
  emailRsvp: boolean;
  emailViews: boolean;
  emailProduct: boolean;
}

/**
 * A single support ticket or feedback entry.
 */
export interface SupportTicket {
  id: string;
  /** Email of the sender (optional for anonymous users). */
  email?: string;
  /** Category of the issue or feedback. */
  category: 'bug' | 'question' | 'feature' | 'other';
  /** Short subject/title. */
  subject: string;
  /** Detailed description. */
  message: string;
  /** Optional screenshot data URL (base64). */
  screenshot?: string;
  /** When the ticket was created. */
  createdAt: string;
  /** When the ticket was last updated. */
  updatedAt: string;
  /** Current status of the ticket. */
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  /** Priority level. */
  priority: 'low' | 'medium' | 'high';
  /** Replies attached to the ticket. */
  replies?: SupportReply[];
}

/**
 * A reply within a support ticket.
 */
export interface SupportReply {
  id: string;
  /** Author: `user` or `admin`. */
  author: 'user' | 'admin';
  /** Reply content. */
  message: string;
  /** When the reply was sent. */
  createdAt: string;
}

/**
 * Cached collection of all support tickets.
 */
export interface SupportData {
  /** Unique ticket id as key. */
  [ticketId: string]: SupportTicket;
}

/**
 * Universal 3D quality modes. `auto` measures the device; the other three are
 * explicit choices a host can make on a known phone.
 */
export type QualityMode = 'auto' | 'high' | 'balanced' | 'battery';

export interface PlatformSettings {
  studioName: string;
  contactEmail: string;
  /** Client-side gate for the local-first workspace; see README for server-side auth. */
  adminAccess: boolean;
  /** Default playback for newly created invitations. */
  musicDefaultOn: boolean;
  /** Reduced-motion preference override; `system` follows the OS setting. */
  motion: 'system' | 'reduced' | 'full';
  /** 3D quality: measured automatically, or forced by the host. */
  quality: QualityMode;
  /** Colour theme for the studio interface. */
  theme: ThemePreference;
  /** Default language for guest-facing invitation pages. */
  language: AccountLanguage;
  /** Notification choices made by the account holder. */
  notifications: NotificationPreferences;
}

export interface PersistedState {
  version: number;
  invitations: Invitation[];
  favorites: string[];
  profile: WorkspaceProfile;
  settings: PlatformSettings;
  /** Template ids hidden by the admin panel. */
  archivedTemplates: string[];
  /** Category overrides created or edited in the admin panel. */
  customCategories: Category[];
  /** Renamed / re-described base categories, keyed by id. */
  categoryOverrides: Record<string, { name?: string; description?: string }>;
  /** Designs saved by the host as reusable templates. */
  customTemplates?: Template[];
  /** User support tickets and feedback. */
  support?: SupportData;
}

export type ValidationErrors = Partial<Record<keyof InvitationContent | 'title', string>>;
