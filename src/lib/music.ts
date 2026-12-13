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

export const TRACKS: MusicTrack[] = [
  // ---- Romantic wedding: warm, major, unhurried but moving -----------------
  {
    id: 'oqshom',
    title: 'Wedding Harp',
    subtitle: 'Francisco Alvear · arfa va torlar',
    artist: 'Francisco Alvear',
    src: '/audio/wedding-harp.mp3',
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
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
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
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
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Uzbek_music.ogg',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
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
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/cinematic/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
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
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/love/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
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
    sourceUrl: 'https://mixkit.co/free-stock-music/tag/wedding/',
    licence: 'Mixkit Stock Music Free License',
    licenceUrl: 'https://mixkit.co/license/#musicFree',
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

type Listener = (state: { playing: boolean; trackId: string | null; volume: number }) => void;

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

  get isPlaying(): boolean {
    return this.timer !== null || (this.audio !== null && !this.audio.paused);
  }

  /** `recording` when a licensed file is playing, `synth` otherwise. */
  get playbackMode(): 'synth' | 'recording' {
    return this.mode;
  }

  get currentTrackId(): string | null {
    return this.track?.id ?? null;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const state = { playing: this.isPlaying, trackId: this.currentTrackId, volume: this.volume };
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
    if (!track) return false;

    // A licensed recording wins over the synthesised version.
    if (track.src) {
      const started = await this.playRecording(track, volume);
      if (started) return true;
      // A missing or blocked file falls back to the synth instead of silence.
    }

    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    this.stopInternal();
    this.track = track;
    this.volume = volume;
    if (this.master) {
      // Fade in: no click, no sudden loud first chord.
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setValueAtTime(0, ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(volume, ctx.currentTime + 1.1);
    }
    this.step = 0;
    this.melodyIndex = 0;
    this.mode = 'synth';
    this.nextNoteAt = ctx.currentTime + 0.2;
    this.timer = window.setInterval(() => this.schedule(), 120);
    this.schedule();
    this.emit();
    return true;
  }

  /** Plays a licensed file with a fade in, and reports false if it cannot. */
  private async playRecording(track: MusicTrack, volume: number): Promise<boolean> {
    this.stopInternal();
    const audio = new Audio(track.src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    // A big file on a slow link can leave `play()` pending for a long time. Do
    // not block the button on it: accept the start after a short wait, and fall
    // back to the synth only when the file really fails.
    const started = await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      audio.addEventListener('playing', () => done(true), { once: true });
      audio.addEventListener('error', () => done(false), { once: true });
      window.setTimeout(() => done(true), 2500);
      void audio.play().then(
        () => done(true),
        () => done(false),
      );
    });
    if (!started) {
      audio.pause();
      return false;
    }
    this.audio = audio;
    this.mode = 'recording';
    this.volume = volume;
    this.fadeTo(volume, 1200);
    this.emit();
    return true;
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
    const ctx = this.ctx;
    if (ctx && this.master) {
      // Fade out before the scheduler stops, so the last chord is not cut.
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    }
    const audio = this.audio;
    if (audio) {
      this.fadeTo(0, 420);
      window.setTimeout(() => {
        audio.pause();
        audio.src = '';
        if (this.audio === audio) this.audio = null;
      }, 460);
    }
    this.stopInternal();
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
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    this.track = null;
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
