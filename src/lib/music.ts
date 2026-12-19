/**
 * Music system.
 *
 * Every track is composed and synthesised in the browser by the Web Audio API
 * from the scales, progressions and rhythms below. The audio is original to
 * this project: no commercial recordings, no licensing exposure, no network
 * asset, so a guest's invitation stays fast.
 *
 * The engine is a small instrument rack, not one oscillator recipe: a felt
 * piano, warm strings, a plucked guitar, a flute, a celesta, an oud and a frame
 * drum. Each voice has its own envelope, filter and humanised timing, and the
 * master chain ends in a compressor so overlapping voices never clip.
 */

import { AppError, reportError } from './errors';

export type MusicCategory =
  | 'romantic'
  | 'luxury'
  | 'traditional'
  | 'cinematic'
  | 'vintage'
  | 'garden';

export type InstrumentId =
  | 'felt'
  | 'piano'
  | 'strings'
  | 'guitar'
  | 'flute'
  | 'celesta'
  | 'oud'
  | 'doira';

export type MusicSourceKind = 'recording' | 'synthesis';

/**
 * Machine-readable source and licence facts for a track. The editor, the guest
 * player and the review export read these fields instead of guessing from copy.
 */
export interface MusicRights {
  kind: MusicSourceKind;
  /** Composer, performer or rights holder. */
  holder: string;
  /** Licence name exactly as the source states it. */
  licence: string;
  licenceUrl: string | null;
  sourceUrl: string | null;
  commercialUse: boolean;
  attributionRequired: boolean;
  shareAlike: boolean;
  /** Ready-to-show credit line. */
  credit: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  subtitle: string;
  category: MusicCategory;
  mood: string;
  /** Beats per minute of the underlying pulse. */
  tempo: number;
  /** MIDI note of the tonal centre. */
  root: number;
  scale: number[];
  /** Chords as semitone offsets from the tonal centre. */
  progression: number[][];
  /** Melody notes as semitone offsets, played on the rhythm below. */
  melody: number[];
  /** One entry per eighth note of a 16-step bar: 1 plays the next melody note. */
  rhythm: number[];
  /** The voices this track uses. */
  instruments: InstrumentId[];
  /** A soft frame drum on the pulse. */
  percussion?: boolean;
  /** Arpeggio keeps the chord moving; pad holds it. */
  feel: 'arp' | 'pad';
  lengthLabel: string;
  /**
   * A licensed recording. The file lives in `public/audio/`; when it is missing
   * the synthesised version plays instead.
   */
  src?: string;
  /** Composer or performer of the recording. */
  artist?: string;
  /** Where the recording was published. */
  sourceUrl?: string;
  /** Licence name, exactly as the source states it. */
  licence?: string;
  /** Link to the licence text. */
  licenceUrl?: string;
  /** Source and licence of the recording, shown in the review page. */
  credit?: string;
  /** Actual length of the recording file in seconds (not the synth loop). */
  durationSeconds?: number;
  /** Structured source and licence facts; derived for synthesised tracks. */
  rights?: MusicRights;
}

export interface MusicCandidate {
  id: string;
  title: string;
  artist: string;
  category: MusicCategory;
  /** Genre as the source lists it. */
  genre: string;
  duration: string;
  /** Streamable preview. Never downloaded unless the licence allows it. */
  previewUrl?: string;
  sourceUrl: string;
  licence: string;
  licenceUrl: string;
  /** `integrated` plays inside the product; `reference` is a link only. */
  status: 'integrated' | 'reference';
  /** Why a reference-only track was not downloaded. */
  note?: string;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];

export const MUSIC_CATEGORIES: { id: MusicCategory; label: string; note: string }[] = [
  { id: 'romantic', label: 'Romantik to‘y', note: 'Iliq pianino, torlar, gitara' },
  { id: 'luxury', label: 'Hashamatli tantana', note: 'Orkestr va boy pianino' },
  { id: 'traditional', label: 'O‘zbek to‘yi', note: 'Ud, dutor, doira' },
  { id: 'cinematic', label: 'Kinematik sevgi', note: 'Emotsional pianino va torlar' },
  { id: 'vintage', label: 'Vintage romantika', note: 'Nostalgik, shirin pianino' },
  { id: 'garden', label: 'Bog‘ romantikasi', note: 'Fleyta, gitara, yengillik' },
];

const MIXKIT_LICENCE = 'Mixkit Stock Music Free License';
const MIXKIT_URL = 'https://mixkit.co/license/#musicFree';

function recordingRights(input: {
  holder: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  credit: string;
  attributionRequired?: boolean;
  shareAlike?: boolean;
}): MusicRights {
  return {
    kind: 'recording',
    holder: input.holder,
    licence: input.licence,
    licenceUrl: input.licenceUrl,
    sourceUrl: input.sourceUrl,
    commercialUse: true,
    attributionRequired: input.attributionRequired ?? false,
    shareAlike: input.shareAlike ?? false,
    credit: input.credit,
  };
}

/** Derived rights for the browser-synthesised tracks of this project. */
const SYNTHESIS_RIGHTS: MusicRights = {
  kind: 'synthesis',
  holder: 'Taklifnoma Studio',
  licence: 'Loyiha uchun original kompozitsiya',
  licenceUrl: null,
  sourceUrl: null,
  commercialUse: true,
  attributionRequired: false,
  shareAlike: false,
  credit: 'Taklifnoma Studio tomonidan yaratilgan original kompozitsiya (brauzerda sintezlangan).',
};

export const TRACKS: MusicTrack[] = [
  // ---- Romantic wedding: warm, major, unhurried but moving -----------------
  {
    id: 'oqshom',
    title: 'Wedding Harp',
    subtitle: 'Francisco Alvear · arfa va torlar',
    artist: 'Francisco Alvear',
    src: '/audio/wedding-harp.mp3',
    durationSeconds: 141,
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: MIXKIT_LICENCE,
    licenceUrl: MIXKIT_URL,
    credit: '«Wedding Harp» — Francisco Alvear, Mixkit Stock Music Free License.',
    rights: recordingRights({
      holder: 'Francisco Alvear',
      licence: MIXKIT_LICENCE,
      licenceUrl: MIXKIT_URL,
      sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
      credit: '«Wedding Harp» — Francisco Alvear, Mixkit Stock Music Free License.',
    }),
    category: 'romantic',
    mood: 'Iliq, romantik',
    tempo: 76,
    root: 62,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [7, 11, 14],
      [9, 12, 16],
      [5, 9, 12],
    ],
    melody: [4, 7, 9, 11, 9, 7, 4, 2],
    rhythm: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    instruments: ['piano', 'strings'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'bahor',
    title: 'Bahor',
    subtitle: 'Gitara va yengil selesta',
    category: 'romantic',
    mood: 'Yorqin, quvnoq',
    tempo: 88,
    root: 55,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [9, 12, 16],
      [5, 9, 12],
      [7, 11, 14],
    ],
    melody: [7, 9, 11, 14, 12, 9, 7, 4],
    rhythm: [1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0],
    instruments: ['guitar', 'celesta'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },

  // ---- Luxury celebration: strings forward, grand but light ---------------
  {
    id: 'zarafshon',
    title: 'Wedding 01',
    subtitle: 'Francisco Alvear · orkestr va torlar',
    artist: 'Francisco Alvear',
    src: '/audio/wedding-orchestra.mp3',
    durationSeconds: 146,
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: MIXKIT_LICENCE,
    licenceUrl: MIXKIT_URL,
    credit: '«Wedding 01» — Francisco Alvear, Mixkit Stock Music Free License.',
    rights: recordingRights({
      holder: 'Francisco Alvear',
      licence: MIXKIT_LICENCE,
      licenceUrl: MIXKIT_URL,
      sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
      credit: '«Wedding 01» — Francisco Alvear, Mixkit Stock Music Free License.',
    }),
    category: 'luxury',
    mood: 'Hashamatli, iliq',
    tempo: 84,
    root: 60,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [5, 9, 12],
      [9, 12, 16],
      [7, 11, 14],
    ],
    melody: [12, 11, 9, 7, 9, 11, 12, 14],
    rhythm: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0],
    instruments: ['strings', 'piano'],
    feel: 'pad',
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'marosim',
    title: 'Marosim',
    subtitle: 'Orkestr, selesta va doira',
    category: 'luxury',
    mood: 'Tantanali, bayramona',
    tempo: 92,
    root: 53,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [7, 11, 14],
      [5, 9, 12],
      [0, 4, 7],
    ],
    melody: [7, 12, 9, 7, 5, 9, 12, 14],
    rhythm: [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1],
    instruments: ['strings', 'celesta'],
    feel: 'pad',
    percussion: true,
    lengthLabel: 'Cheksiz tsikl',
  },

  // ---- Uzbek wedding: bright maqom colour, major mode ---------------------
  {
    id: 'navo',
    title: 'Uzbek music',
    subtitle: 'An’anaviy o‘zbek musiqasi · jonli yozuv',
    artist: 'Teddyboum123',
    src: '/audio/uzbek-heritage.mp3',
    durationSeconds: 383,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    credit: '"Uzbek music" by Teddyboum123, CC BY-SA 3.0, via Wikimedia Commons.',
    rights: recordingRights({
      holder: 'Teddyboum123',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg',
      credit: '"Uzbek music" by Teddyboum123, CC BY-SA 3.0, via Wikimedia Commons.',
      attributionRequired: true,
      shareAlike: true,
    }),
    category: 'traditional',
    mood: 'O‘zbekona, xushchaqchaq',
    tempo: 96,
    root: 50,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ],
    melody: [7, 9, 10, 12, 14, 12, 9, 7],
    rhythm: [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0],
    instruments: ['oud', 'strings'],
    feel: 'arp',
    percussion: true,
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'dutor',
    title: 'Dutor',
    subtitle: 'Dutor va fleyta dialogi',
    category: 'traditional',
    mood: 'Nafis, samimiy',
    tempo: 88,
    root: 57,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [9, 12, 16],
      [5, 9, 12],
      [7, 11, 14],
    ],
    melody: [9, 12, 14, 12, 9, 7, 5, 4],
    rhythm: [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    instruments: ['oud', 'flute'],
    feel: 'arp',
    percussion: true,
    lengthLabel: 'Cheksiz tsikl',
  },

  // ---- Cinematic love: builds without turning sad -------------------------
  {
    id: 'nur',
    title: 'A New Life',
    subtitle: 'Eugenio Mininni · pianino va torlar',
    artist: 'Eugenio Mininni',
    src: '/audio/a-new-life.mp3',
    durationSeconds: 99,
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: MIXKIT_LICENCE,
    licenceUrl: MIXKIT_URL,
    credit: '«A New Life» — Eugenio Mininni, Mixkit Stock Music Free License.',
    rights: recordingRights({
      holder: 'Eugenio Mininni',
      licence: MIXKIT_LICENCE,
      licenceUrl: MIXKIT_URL,
      sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
      credit: '«A New Life» — Eugenio Mininni, Mixkit Stock Music Free License.',
    }),
    category: 'cinematic',
    mood: 'Emotsional, iliq',
    tempo: 80,
    root: 64,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [5, 9, 12],
      [9, 12, 16],
      [7, 11, 14],
    ],
    melody: [7, 9, 12, 14, 16, 14, 12, 9],
    rhythm: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
    instruments: ['piano', 'strings'],
    feel: 'pad',
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'tantana',
    title: 'Tantana',
    subtitle: 'Torlar, selesta va doira',
    category: 'cinematic',
    mood: 'Yuksalib boruvchi, quvnoq',
    tempo: 96,
    root: 55,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [7, 11, 14],
      [9, 12, 16],
      [5, 9, 12],
    ],
    melody: [7, 12, 14, 16, 14, 12, 9, 7],
    rhythm: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0],
    instruments: ['strings', 'celesta'],
    feel: 'arp',
    percussion: true,
    lengthLabel: 'Cheksiz tsikl',
  },

  // ---- Vintage romance: warm, never mournful ------------------------------
  {
    id: 'eski-radio',
    title: 'Old Letter',
    subtitle: 'Michael Ramir C. · iliq pianino',
    artist: 'Michael Ramir C.',
    src: '/audio/old-letter.mp3',
    durationSeconds: 165,
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: MIXKIT_LICENCE,
    licenceUrl: MIXKIT_URL,
    credit: '«Old Letter» — Michael Ramir C., Mixkit Stock Music Free License.',
    rights: recordingRights({
      holder: 'Michael Ramir C.',
      licence: MIXKIT_LICENCE,
      licenceUrl: MIXKIT_URL,
      sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
      credit: '«Old Letter» — Michael Ramir C., Mixkit Stock Music Free License.',
    }),
    category: 'vintage',
    mood: 'Nostalgik, shirin',
    tempo: 82,
    root: 58,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [9, 12, 16],
      [2, 5, 9],
      [7, 11, 14],
    ],
    melody: [7, 9, 11, 9, 7, 4, 2, 4],
    rhythm: [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    instruments: ['felt', 'celesta'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'kechki-seans',
    title: 'Kechki seans',
    subtitle: 'Pianino, bas va yumshoq ritm',
    category: 'vintage',
    mood: 'Jazzga yaqin, xotirjam',
    tempo: 90,
    root: 63,
    scale: MAJOR,
    progression: [
      [0, 4, 7, 11],
      [9, 12, 16, 19],
      [5, 9, 12, 16],
      [7, 11, 14, 17],
    ],
    melody: [12, 9, 11, 7, 9, 12, 14, 12],
    rhythm: [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    instruments: ['piano', 'felt'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },

  // ---- Garden romance: light, airy, peaceful ------------------------------
  {
    id: 'sokin-tong',
    title: 'Sokin tong',
    subtitle: 'Fleyta va yumshoq pianino',
    category: 'garden',
    mood: 'Tiniq, xotirjam',
    tempo: 72,
    root: 55,
    scale: MAJOR,
    progression: [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ],
    melody: [7, 9, 11, 12, 11, 9, 7, 4],
    rhythm: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    instruments: ['flute', 'felt'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },
  {
    id: 'bog',
    title: 'Wind Leaves',
    subtitle: 'Eugenio Mininni · akustik gitara',
    artist: 'Eugenio Mininni',
    src: '/audio/wind-leaves.mp3',
    durationSeconds: 205,
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: MIXKIT_LICENCE,
    licenceUrl: MIXKIT_URL,
    credit: '«Wind Leaves» — Eugenio Mininni, Mixkit Stock Music Free License.',
    rights: recordingRights({
      holder: 'Eugenio Mininni',
      licence: MIXKIT_LICENCE,
      licenceUrl: MIXKIT_URL,
      sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
      credit: '«Wind Leaves» — Eugenio Mininni, Mixkit Stock Music Free License.',
    }),
    category: 'garden',
    mood: 'Yashil, quvnoq',
    tempo: 80,
    root: 60,
    scale: LYDIAN,
    progression: [
      [0, 4, 7],
      [7, 11, 14],
      [9, 12, 16],
      [5, 9, 12],
    ],
    melody: [4, 7, 9, 12, 9, 7, 2, 4],
    rhythm: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1],
    instruments: ['guitar', 'strings'],
    feel: 'arp',
    lengthLabel: 'Cheksiz tsikl',
  },
];
/**
 * Discovered tracks that are not part of the product yet. They stream from the
 * source so nothing is re-hosted without a licence that allows it.
 */
export const MUSIC_CANDIDATES: MusicCandidate[] = [
  {
    id: 'cand-romantic-1',
    title: 'Romantic',
    artist: 'Francisco Alvear',
    category: 'romantic',
    genre: 'Film Score',
    duration: '2:39',
    previewUrl: 'https://assets.mixkit.co/music/659/659.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-romantic-2',
    title: 'Possible Dreams',
    artist: 'Eugenio Mininni',
    category: 'romantic',
    genre: 'Classical',
    duration: '2:39',
    previewUrl: 'https://assets.mixkit.co/music/599/599.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-romantic-3',
    title: 'Special Days',
    artist: 'Ahjay Stelino',
    category: 'romantic',
    genre: 'Classical',
    duration: '2:02',
    previewUrl: 'https://assets.mixkit.co/music/19/19.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-romantic-4',
    title: 'Forever in My Heart',
    artist: 'Michael Ramir C.',
    category: 'romantic',
    genre: 'Contemporary Folk',
    duration: '2:29',
    previewUrl: 'https://assets.mixkit.co/music/797/797.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-luxury-1',
    title: 'Wedding Music',
    artist: 'Arulo',
    category: 'luxury',
    genre: 'Orchestral Pop',
    duration: '2:09',
    previewUrl: 'https://assets.mixkit.co/music/272/272.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-luxury-2',
    title: 'Wedding 02',
    artist: 'Francisco Alvear',
    category: 'luxury',
    genre: 'Film Score',
    duration: '2:16',
    previewUrl: 'https://assets.mixkit.co/music/660/660.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-luxury-3',
    title: 'Skyline',
    artist: 'Eugenio Mininni',
    category: 'luxury',
    genre: 'Classical',
    duration: '3:26',
    previewUrl: 'https://assets.mixkit.co/music/601/601.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-luxury-4',
    title: 'Discover',
    artist: 'Eugenio Mininni',
    category: 'luxury',
    genre: 'Orchestral Pop',
    duration: '2:24',
    previewUrl: 'https://assets.mixkit.co/music/587/587.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-trad-1',
    title: 'Lazgi',
    artist: 'Iskandarova Dilnoza va ansambl',
    category: 'traditional',
    genre: 'Dutar',
    duration: '3:23',
    sourceUrl: 'https://ohang.uz/96',
    licence: 'Ohang.uz public licence (free for personal, creative and commercial use; no resale of unaltered recordings)',
    licenceUrl: 'https://ohang.uz/en/about',
    status: 'reference',
    note: 'Fayl to‘g‘ridan-to‘g‘ri yuklab olinmaydi (server AccessDenied qaytaradi). Havola bilan tinglanadi.',
  },
  {
    id: 'cand-trad-2',
    title: 'Ud mavrigi',
    artist: 'Malikov Umidjon, Malikov Safarali',
    category: 'traditional',
    genre: 'Oud',
    duration: '3:53',
    sourceUrl: 'https://ohang.uz/17',
    licence: 'Ohang.uz public licence (free for personal, creative and commercial use; no resale of unaltered recordings)',
    licenceUrl: 'https://ohang.uz/en/about',
    status: 'reference',
    note: 'Fayl to‘g‘ridan-to‘g‘ri yuklab olinmaydi (server AccessDenied qaytaradi). Havola bilan tinglanadi.',
  },
  {
    id: 'cand-trad-3',
    title: 'Tanovar',
    artist: 'Abdullayev Shaxrux va ansambl',
    category: 'traditional',
    genre: 'Doira, gijak, qanun',
    duration: '2:52',
    sourceUrl: 'https://ohang.uz/54',
    licence: 'Ohang.uz public licence (free for personal, creative and commercial use; no resale of unaltered recordings)',
    licenceUrl: 'https://ohang.uz/en/about',
    status: 'reference',
    note: 'Fayl to‘g‘ridan-to‘g‘ri yuklab olinmaydi (server AccessDenied qaytaradi). Havola bilan tinglanadi.',
  },
  {
    id: 'cand-trad-4',
    title: 'Xiva uforisi',
    artist: 'Ohang arxivi',
    category: 'traditional',
    genre: 'Surnay, doira',
    duration: '3:51',
    sourceUrl: 'https://ohang.uz/uz/samples',
    licence: 'Ohang.uz public licence (free for personal, creative and commercial use; no resale of unaltered recordings)',
    licenceUrl: 'https://ohang.uz/en/about',
    status: 'reference',
    note: 'Fayl to‘g‘ridan-to‘g‘ri yuklab olinmaydi (server AccessDenied qaytaradi). Havola bilan tinglanadi.',
  },
  {
    id: 'cand-cine-1',
    title: 'Love in the Air',
    artist: 'Ahjay Stelino',
    category: 'cinematic',
    genre: 'Film Score',
    duration: '2:00',
    previewUrl: 'https://assets.mixkit.co/music/41/41.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-cine-2',
    title: 'Drawing the Sky',
    artist: 'Eugenio Mininni',
    category: 'cinematic',
    genre: 'Orchestral Pop',
    duration: '3:27',
    previewUrl: 'https://assets.mixkit.co/music/606/606.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-cine-3',
    title: 'Romantic 05',
    artist: 'Lily J',
    category: 'cinematic',
    genre: 'Underscore',
    duration: '1:52',
    previewUrl: 'https://assets.mixkit.co/music/759/759.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-cine-4',
    title: 'Classical vibes 1',
    artist: 'Grigoriy Nuzhny',
    category: 'cinematic',
    genre: 'Film Score',
    duration: '1:50',
    previewUrl: 'https://assets.mixkit.co/music/681/681.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-vint-1',
    title: 'Sicilian Cafe',
    artist: 'Eugenio Mininni',
    category: 'vintage',
    genre: 'Film Score',
    duration: '2:28',
    previewUrl: 'https://assets.mixkit.co/music/600/600.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-vint-2',
    title: 'Romantic Vacation',
    artist: 'Ahjay Stelino',
    category: 'vintage',
    genre: 'Jazz Blues',
    duration: '1:52',
    previewUrl: 'https://assets.mixkit.co/music/89/89.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-vint-3',
    title: 'Beautiful Dream',
    artist: 'Diego Nava',
    category: 'vintage',
    genre: 'Jazz',
    duration: '1:37',
    previewUrl: 'https://assets.mixkit.co/music/493/493.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-vint-4',
    title: 'Pop One',
    artist: 'Francisco Alvear',
    category: 'vintage',
    genre: 'Lounge',
    duration: '2:10',
    previewUrl: 'https://assets.mixkit.co/music/664/664.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-garden-1',
    title: 'Relaxing Country',
    artist: 'Ahjay Stelino',
    category: 'garden',
    genre: 'Country',
    duration: '1:50',
    previewUrl: 'https://assets.mixkit.co/music/23/23.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-garden-2',
    title: 'Violin Uplift',
    artist: 'Francisco Alvear',
    category: 'garden',
    genre: 'Folk',
    duration: '2:04',
    previewUrl: 'https://assets.mixkit.co/music/675/675.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-garden-3',
    title: 'Summer Fun',
    artist: 'Ahjay Stelino',
    category: 'garden',
    genre: 'Folk Pop',
    duration: '2:19',
    previewUrl: 'https://assets.mixkit.co/music/13/13.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
  {
    id: 'cand-garden-4',
    title: 'Fifth of February',
    artist: 'Michael Ramir C.',
    category: 'garden',
    genre: 'Country',
    duration: '3:08',
    previewUrl: 'https://assets.mixkit.co/music/1028/1028.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
    status: 'reference',
  },
];


export function getTrack(id: string | null): MusicTrack | null {
  return TRACKS.find((track) => track.id === id) ?? null;
}

export function tracksByCategory(category: MusicCategory): MusicTrack[] {
  return TRACKS.filter((track) => track.category === category);
}

/** One pass of the loop: 4 chords of 8 beats each. */
export function loopSeconds(track: MusicTrack): number {
  return Math.round((32 * 60) / track.tempo);
}

/** `m:ss` for the player and the review page. */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.max(0, Math.round(totalSeconds % 60));
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Real recording length, or one cycle of the synthesised loop. */
export function trackDurationSeconds(track: MusicTrack): number {
  return track.durationSeconds ?? loopSeconds(track);
}

/** `2:21` for a recording, `Cheksiz tsikl` for a synthesis. */
export function trackLengthLabel(track: MusicTrack): string {
  return track.durationSeconds ? formatDuration(track.durationSeconds) : track.lengthLabel;
}

/** Structured rights for every track. Recordings carry explicit facts. */
export function trackRights(track: MusicTrack): MusicRights {
  return track.rights ?? SYNTHESIS_RIGHTS;
}

/**
 * The track a template opens with. The host can always pick another one; this
 * is only the first, most fitting suggestion.
 */
const RECOMMENDED: { match: RegExp; track: string }[] = [
  { match: /^video-wedding-1/, track: 'bog' },
  { match: /^video-wedding-2/, track: 'oqshom' },
  { match: /^video-wedding-3/, track: 'sokin-tong' },
  { match: /^video-wedding-4/, track: 'bahor' },
  { match: /^video-wedding-5/, track: 'nur' },
  { match: /^video-wedding-6/, track: 'eski-radio' },
  { match: /^video-wedding-7/, track: 'marosim' },
  { match: /^vintage-tv/, track: 'eski-radio' },
  { match: /^royal-classic/, track: 'marosim' },
  { match: /^lux-editorial/, track: 'zarafshon' },
  { match: /^botanical/, track: 'sokin-tong' },
  { match: /^floral/, track: 'bahor' },
  { match: /^uzbek/, track: 'navo' },
  { match: /^vintage/, track: 'eski-radio' },
  { match: /^gold/, track: 'zarafshon' },
  { match: /^med/, track: 'dutor' },
  { match: /^european/, track: 'kechki-seans' },
  { match: /^cinematic/, track: 'oqshom' },
  { match: /^arch/, track: 'marosim' },
  { match: /^minimal/, track: 'sokin-tong' },
  { match: /^bnw/, track: 'kechki-seans' },
  { match: /^contemp/, track: 'zarafshon' },
  { match: /^interactive/, track: 'nur' },
  { match: /^story-/, track: 'oqshom' },
  { match: /^typo-/, track: 'kechki-seans' },
  { match: /^season-/, track: 'bahor' },
];

export function recommendedTrackFor(templateId: string): string {
  for (const rule of RECOMMENDED) {
    if (rule.match.test(templateId)) return rule.track;
  }
  return 'oqshom';
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export interface MusicEngineState {
  playing: boolean;
  trackId: string | null;
  volume: number;
  loading: boolean;
  error: string | null;
  /** `recording` for a licensed file, `synth` for the browser instrument. */
  mode: 'synth' | 'recording';
  /** True when a running recording is waiting for more data. */
  buffering: boolean;
  /** Non-fatal note, for example a synth fallback after a failed file. */
  notice: string | null;
}

type Listener = (state: MusicEngineState) => void;

/**
 * A small, allocation-conscious scheduler. It looks ahead 500 ms every 120 ms so
 * playback stays steady even when the main thread is busy rendering previews.
 */
class MusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wet: GainNode | null = null;
  private timer: number | null = null;
  private nextNoteAt = 0;
  private step = 0;
  private melodyIndex = 0;
  private track: MusicTrack | null = null;
  private volume = 0.5;
  private listeners = new Set<Listener>();
  private audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private mode: 'synth' | 'recording' = 'synth';
  private loading = false;
  private error: string | null = null;
  /** Bumped on every start/stop so a slow file can never win a newer request. */
  private requestId = 0;
  /** A recording element that is still waiting for its first sound. */
  private pendingAudio: HTMLAudioElement | null = null;
  private cancelPending: (() => void) | null = null;
  /** Removes the runtime listeners of the active recording. */
  private cleanupCurrent: (() => void) | null = null;
  private buffering = false;
  private notice: string | null = null;

  constructor() {
    if (typeof window === 'undefined') return;
    // Closing or navigating away frees the audio element and the context.
    const release = () => this.release();
    window.addEventListener('pagehide', release);
    window.addEventListener('beforeunload', release);
  }

  get isPlaying(): boolean {
    return this.timer !== null || (this.audio !== null && !this.audio.paused && !this.audio.ended);
  }

  /** `recording` when a licensed file is playing, `synth` otherwise. */
  get playbackMode(): 'synth' | 'recording' {
    return this.mode;
  }

  /** A start is waiting for the browser to allow or load audio. */
  get isLoading(): boolean {
    return this.loading;
  }

  /** Last human-readable start failure, cleared by the next attempt. */
  get lastError(): string | null {
    return this.error;
  }

  get currentTrackId(): string | null {
    return this.track?.id ?? null;
  }

  private snapshot(): MusicEngineState {
    return {
      playing: this.isPlaying,
      trackId: this.currentTrackId,
      volume: this.volume,
      loading: this.loading,
      error: this.error,
      mode: this.mode,
      buffering: this.buffering,
      notice: this.notice,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    // A component that mounts mid-start still sees the current state.
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const state = this.snapshot();
    this.listeners.forEach((listener) => listener(state));
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;

    // A gentle compressor keeps overlapping voices from clipping.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.35;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.buildImpulse(ctx, 2.2, 2.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.2;

    master.connect(comp);
    comp.connect(ctx.destination);
    wet.connect(reverb);
    reverb.connect(master);

    this.ctx = ctx;
    this.master = master;
    this.wet = wet;
    return ctx;
  }

  private buildImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buffer;
  }

  /** Must be called from a user gesture the first time. */
  async play(trackId: string, volume = this.volume): Promise<boolean> {
    const track = getTrack(trackId);
    if (!track) {
      this.error = 'Trek topilmadi.';
      this.emit();
      return false;
    }

    // A second start cancels the first: two tracks must never overlap, even
    // when the first one is still waiting for its file to load.
    const requestId = ++this.requestId;
    const safeVolume = Math.min(1, Math.max(0, volume));
    this.stopInternal();
    this.loading = true;
    this.error = null;
    this.notice = null;
    this.buffering = false;
    this.emit();

    // A licensed recording wins over the synthesised version.
    let recordingReason: string | null = null;
    if (track.src) {
      const attempt = await this.startRecording(track, safeVolume, requestId);
      if (requestId !== this.requestId) return false;
      if (attempt.ok) {
        this.loading = false;
        this.emit();
        return true;
      }
      // A blocked autoplay is a real answer for the visitor, not a missing
      // file: report it and do not start a second sound behind their back.
      if (attempt.blocked) {
        this.loading = false;
        this.error = attempt.reason ?? 'Brauzer avtomatik ijroni blokladi.';
        this.emit();
        return false;
      }
      recordingReason = attempt.reason;
    }

    if (requestId !== this.requestId) return false;
    let ctx: AudioContext | null = null;
    try {
      ctx = this.ensureContext();
    } catch (error) {
      reportError(error, { area: 'audio', action: 'create-context' });
      this.loading = false;
      this.error = 'Brauzer audio tizimini ishga tushirib bo‘lmadi. Qayta urinib ko‘ring.';
      this.emit();
      return false;
    }
    if (!ctx) {
      this.loading = false;
      this.error = 'Brauzer ovozni qo‘llab-quvvatlamaydi.';
      this.emit();
      return false;
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        this.loading = false;
        this.error = 'Brauzer avtomatik ijroni blokladi. Ijro tugmasini yana bir marta bosing.';
        this.emit();
        return false;
      }
    }
    if (requestId !== this.requestId) return false;
    this.track = track;
    this.volume = safeVolume;
    this.mode = 'synth';
    if (this.master) {
      // Fade in: no click, no sudden loud first chord.
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setValueAtTime(0, ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(safeVolume, ctx.currentTime + 1.1);
    }
    this.step = 0;
    this.melodyIndex = 0;
    this.nextNoteAt = ctx.currentTime + 0.2;
    this.timer = window.setInterval(() => this.schedule(), 120);
    this.schedule();
    this.loading = false;
    if (recordingReason) {
      this.notice = 'Yozuv ijro etilmadi — sintez versiya ijro etilmoqda.';
    }
    this.emit();
    return true;
  }

  /**
   * Starts a licensed file. Resolves only when sound is actually playing, when
   * the browser blocks it, or when the file fails; a slow file never counts as
   * playing. Runtime errors after the start are watched as well.
   */
  private async startRecording(
    track: MusicTrack,
    volume: number,
    requestId: number,
  ): Promise<{ ok: boolean; reason: string | null; blocked?: boolean }> {
    const audio = new Audio(track.src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    this.pendingAudio = audio;

    const outcome = await new Promise<{ ok: boolean; reason: string | null; blocked?: boolean }>(
      (resolve) => {
        let settled = false;
        let timeout = 0;
        const finish = (ok: boolean, reason: string | null = null, blocked = false) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeout);
          audio.removeEventListener('playing', onPlaying);
          audio.removeEventListener('error', onError);
          resolve({ ok, reason, blocked });
        };
        const onPlaying = () => finish(true);
        const onError = () => {
          const message = 'Audio faylni yuklab bo‘lmadi (tarmoq yoki format xatosi).';
          reportError(
            new AppError('media', undefined, {
              userMessage: message,
              technical: `Audio element error for track ${track.id}`,
              retryable: false,
            }),
            { area: 'audio', action: 'recording-load' },
          );
          finish(false, message);
        };
        this.cancelPending = () => finish(false, null);
        timeout = window.setTimeout(() => {
          const message = 'Audio fayl juda sekin yuklanmoqda.';
          reportError(
            new AppError('timeout', undefined, {
              userMessage: message,
              technical: 'Audio recording load timed out after 4500 ms',
            }),
            { area: 'audio', action: 'recording-load' },
          );
          finish(false, message);
        }, 4500);
        audio.addEventListener('playing', onPlaying);
        audio.addEventListener('error', onError);
        void audio.play().then(
          () => {
            // `play()` can resolve before the first frame is audible; wait for
            // `playing` unless the decoder is already ready.
            if (audio.readyState >= 3) finish(true);
          },
          (error: unknown) => {
            const name = error instanceof DOMException ? error.name : '';
            if (name === 'NotAllowedError') {
              finish(
                false,
                'Brauzer avtomatik ijroni blokladi. Ijro tugmasini yana bir marta bosing.',
                true,
              );
              return;
            }
            if (name !== 'AbortError') {
              reportError(
                error,
                { area: 'audio', action: 'recording-play' },
              );
            }
            finish(false, 'Audio faylni ijro etib bo‘lmadi.');
          },
        );
      },
    );
    this.cancelPending = null;
    if (this.pendingAudio === audio) this.pendingAudio = null;

    // A newer start (or a pause) arrived while the file was loading: throw the
    // stale element away so it cannot begin on top of the new track.
    if (requestId !== this.requestId) {
      this.releaseElement(audio);
      return { ok: false, reason: null };
    }
    if (!outcome.ok) {
      this.releaseElement(audio);
      return outcome;
    }

    this.audio = audio;
    this.mode = 'recording';
    this.track = track;
    this.volume = volume;

    const onRuntimeError = () => {
      if (this.audio !== audio) return;
      const message = 'Yozuv uzilib qoldi. Qayta urinib ko‘ring.';
      reportError(
        new AppError('media', undefined, {
          userMessage: message,
          technical: `Audio runtime error for track ${track.id}`,
          retryable: true,
        }),
        { area: 'audio', action: 'recording-runtime' },
      );
      this.error = message;
      this.stopInternal();
      this.emit();
    };
    const onBuffering = () => {
      if (this.audio !== audio) return;
      this.buffering = true;
      this.loading = true;
      this.emit();
    };
    const onReady = () => {
      if (this.audio !== audio) return;
      this.buffering = false;
      this.loading = false;
      this.emit();
    };
    audio.addEventListener('error', onRuntimeError);
    audio.addEventListener('waiting', onBuffering);
    audio.addEventListener('stalled', onBuffering);
    audio.addEventListener('playing', onReady);
    audio.addEventListener('canplay', onReady);
    this.cleanupCurrent = () => {
      audio.removeEventListener('error', onRuntimeError);
      audio.removeEventListener('waiting', onBuffering);
      audio.removeEventListener('stalled', onBuffering);
      audio.removeEventListener('playing', onReady);
      audio.removeEventListener('canplay', onReady);
    };

    this.fadeTo(volume, 1200);
    this.emit();
    return { ok: true, reason: null };
  }

  /** Stops an element and releases its network buffer. */
  private releaseElement(audio: HTMLAudioElement): void {
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch {
      /* the element may already be detached */
    }
  }

  private clearPending(): void {
    if (this.cancelPending) {
      this.cancelPending();
      this.cancelPending = null;
    }
    if (this.pendingAudio) {
      this.releaseElement(this.pendingAudio);
      this.pendingAudio = null;
    }
  }

  /** Smooth volume ramp for the recording path. */
  private fadeTo(target: number, duration: number): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const audio = this.audio;
    if (!audio) return;
    const from = audio.volume;
    const startedAt = performance.now();
    this.fadeTimer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / duration);
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (progress >= 1 && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 40);
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.audio) this.fadeTo(this.volume, 120);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
    this.emit();
  }

  pause(): void {
    this.requestId += 1;
    this.loading = false;
    this.buffering = false;
    this.error = null;
    this.notice = null;
    const ctx = this.ctx;
    if (ctx && this.master) {
      // Fade out before the scheduler stops, so the last chord is not cut.
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    }
    this.stopInternal();
    this.emit();
  }

  /** Frees every resource: used when the page is hidden or closed. */
  release(): void {
    this.requestId += 1;
    this.loading = false;
    this.buffering = false;
    this.error = null;
    this.notice = null;
    this.stopInternal();
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    }
    this.emit();
  }

  private stopInternal(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.clearPending();
    if (this.cleanupCurrent) {
      this.cleanupCurrent();
      this.cleanupCurrent = null;
    }
    if (this.audio) {
      this.releaseElement(this.audio);
      this.audio = null;
    }
    this.track = null;
    this.buffering = false;
  }

  private schedule(): void {
    const ctx = this.ctx;
    const track = this.track;
    if (!ctx || !track || !this.master) return;

    const beat = 60 / track.tempo;
    const stepDur = beat / 2;

    while (this.nextNoteAt < ctx.currentTime + 0.5) {
      const barStep = this.step % 16;
      const chordIndex = Math.floor(this.step / 16) % track.progression.length;
      const chord = track.progression[chordIndex];
      const time = this.nextNoteAt;

      if (barStep === 0) {
        // A holding pad belongs to the grand tracks only; the rest keep the
        // chord moving as arpeggios so nothing turns into a slow drone.
        if (track.feel === 'pad') {
          const pad = track.instruments.includes('strings') ? 'strings' : 'felt';
          chord.forEach((offset, index) => {
            this.voice(pad, track.root + offset + 12, time + index * 0.012, beat * 4.2, 0.036);
          });
          const stab = track.instruments.includes('piano') ? 'piano' : 'felt';
          chord.forEach((offset, index) =>
            this.voice(stab, track.root + offset + 12, time + index * 0.03, beat * 2.2, 0.03),
          );
        } else {
          const stab = track.instruments[0] === 'strings' ? 'piano' : track.instruments[0];
          chord.forEach((offset) =>
            this.voice(stab, track.root + offset + 12, time, beat * 1.4, 0.028),
          );
        }
      }

      // Arpeggio on every eighth note: the chord is heard as movement, not haze.
      if (track.feel === 'arp') {
        const arpVoice = track.instruments[0] === 'strings' ? 'piano' : track.instruments[0];
        const offsets = [0, 1, 2, 1];
        const tone = chord[offsets[barStep % offsets.length] % chord.length];
        const octave = barStep < 8 ? 12 : 24;
        this.voice(arpVoice, track.root + tone + octave, time, beat * 1.05, 0.024);
      }

      if (barStep === 0 || barStep === 8) {
        this.voice('felt', track.root - 12 + chord[0], time, beat * 1.4, 0.03);
      }

      if (track.rhythm[barStep]) {
        const note = track.melody[this.melodyIndex % track.melody.length];
        this.melodyIndex += 1;
        const lead = track.instruments.find((id) => id !== 'strings' && id !== 'felt') ?? 'celesta';
        this.voice(lead, track.root + note + 12, time, beat * 1.9, 0.032);
      }

      if (track.percussion && (barStep === 0 || barStep === 6 || barStep === 10)) {
        this.voice('doira', track.root, time, 0.22, 0.03);
      }

      this.step += 1;
      this.nextNoteAt += stepDur;
    }
  }

  /** One instrument voice. Every instrument has its own envelope and filter. */
  private voice(
    instrument: InstrumentId,
    midi: number,
    at: number,
    duration: number,
    peak: number,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    const wet = this.wet;
    if (!ctx || !master || !wet) return;

    // Human timing and velocity: a machine-perfect grid sounds synthetic.
    const when = Math.max(ctx.currentTime, at + (Math.random() - 0.5) * 0.018);
    const level = peak * (0.9 + Math.random() * 0.2);
    const freq = midiToFreq(midi);

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';

    const connect = (node: AudioNode) => {
      node.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      gain.connect(wet);
    };

    if (instrument === 'doira') {
      const noise = ctx.createBufferSource();
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.18), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
      }
      noise.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = 2600;
      filter.Q.value = 0.8;
      gain.gain.setValueAtTime(level, when);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      gain.connect(wet);
      noise.start(when);
      return;
    }

    const osc = ctx.createOscillator();
    osc.frequency.value = freq;

    if (instrument === 'strings') {
      osc.type = 'sawtooth';
      filter.frequency.value = 1700;
      filter.Q.value = 0.4;
      const vibrato = ctx.createOscillator();
      const vibratoGain = ctx.createGain();
      vibrato.frequency.value = 4.6;
      vibratoGain.gain.value = 2.2;
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.detune);
      vibrato.start(when);
      vibrato.stop(when + duration + 0.1);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + Math.min(0.9, duration * 0.4));
      gain.gain.setValueAtTime(level, when + duration * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    } else if (instrument === 'felt' || instrument === 'piano') {
      osc.type = 'sine';
      filter.frequency.value = instrument === 'felt' ? 1500 : 2600;
      const partial = ctx.createOscillator();
      const partialGain = ctx.createGain();
      partial.type = 'sine';
      partial.frequency.value = freq * 2;
      partialGain.gain.value = instrument === 'felt' ? 0.18 : 0.28;
      partial.connect(partialGain);
      partialGain.connect(filter);
      partial.start(when);
      partial.stop(when + duration + 0.05);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    } else if (instrument === 'guitar' || instrument === 'oud') {
      osc.type = 'triangle';
      filter.frequency.value = instrument === 'oud' ? 1800 : 2400;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(duration, 1.6));
      // A short downward bend gives the pluck its character.
      osc.frequency.setValueAtTime(freq * 1.004, when);
      osc.frequency.exponentialRampToValueAtTime(freq, when + 0.12);
    } else if (instrument === 'flute') {
      osc.type = 'sine';
      filter.frequency.value = 2200;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + 0.16);
      gain.gain.setValueAtTime(level, when + duration * 0.75);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    } else {
      // celesta
      osc.type = 'sine';
      filter.frequency.value = 4200;
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.value = freq * 3;
      shimmerGain.gain.value = 0.12;
      shimmer.connect(shimmerGain);
      shimmerGain.connect(filter);
      shimmer.start(when);
      shimmer.stop(when + duration + 0.05);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    }

    connect(osc);
    osc.start(when);
    osc.stop(when + duration + 0.1);
  }
}

export const musicEngine = new MusicEngine();
