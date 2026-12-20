import type {
  Category,
  CategoryId,
  DesignStyleId,
  DisplayFontId,
  LayoutId,
  Palette,
  Template,
  ThreeDMode,
} from '../types';
import { FAMILY_SEEDS } from './families';
import { VINTAGE_TV_TEMPLATE_ID } from './experiences';

export const CATEGORIES: Category[] = [
  {
    id: 'nikoh',
    name: 'Nikoh to‘yi',
    latin: 'Wedding',
    description: "Kelin va kuyov uchun asosiy kun — ikki oilaning birlashuvi.",
    order: 1,
  },
  {
    id: 'fotiha',
    name: 'Fotiha to‘yi',
    latin: 'Engagement',
    description: "Nikohdan oldingi fotiha marosimi vaunashtiruv.",
    order: 2,
  },
  {
    id: 'qiz-uzatish',
    name: 'Qiz uzatish',
    latin: 'Farewell',
    description: "Kelinning ona uyidan chiqishi va yig'i marosimi.",
    order: 3,
  },
  {
    id: 'sunnat',
    name: 'Sunnat to‘yi',
    latin: 'Sunnat',
    description: "O'g'il bolaning sunnat to'yi uchun tantanali taklifnoma.",
    order: 4,
  },
  {
    id: 'beshik',
    name: 'Beshik to‘yi',
    latin: 'Beshik',
    description: "Chaqaloq beshikka solinadigan ilk bayram.",
    order: 5,
  },
  {
    id: 'tugilgan-kun',
    name: 'Tug‘ilgan kun',
    latin: 'Birthday',
    description: "Yosh bayramlari — bolalar va kattalar uchun.",
    order: 6,
  },
  {
    id: 'yubiley',
    name: 'Yubiley',
    latin: 'Anniversary',
    description: "Yubiley va to'y sanalari uchun hashamatli taklifnomalar.",
    order: 7,
  },
  {
    id: 'bitiruv',
    name: 'Bitiruv',
    latin: 'Graduation',
    description: "Bitiruv kechasi, so'nggi qo'ng'iroq va yosh avlod bayrami.",
    order: 8,
  },
  {
    id: 'nahor-oshi',
    name: 'Nahor oshi',
    latin: 'Nahor oshi',
    description: "Tonggi osh va nahor dasturxoni taklifnomasi.",
    order: 9,
  },
  {
    id: 'korporativ',
    name: 'Korporativ tadbirlar',
    latin: 'Corporate',
    description: "Kompaniya kechalari, mukofotlar va yillik uchrashuvlar.",
    order: 10,
  },
  {
    id: 'boshqa',
    name: 'Boshqa bayramlar',
    latin: 'Other',
    description: "Har qanday maxsus kun uchun moslashuvchan taklifnomalar.",
    order: 11,
  },
];

export const PALETTES: Record<string, Palette> = {
  vintageSepia: {
    id: 'vintageSepia',
    name: 'Sepia antik',
    paper: '#2A1B10',
    ink: '#F3E3C8',
    muted: '#C3A98A',
    line: '#4A3524',
    accent: '#C89A5B',
    surface: '#3A2718',
    dark: true,
  },
  ivory: {
    id: 'ivory',
    name: 'Fil suyagi',
    paper: '#FAF7F1',
    ink: '#241F1A',
    muted: '#7b6f60',
    line: '#E3DACC',
    accent: '#93653c',
    surface: '#FFFFFF',
    dark: false,
  },
  sage: {
    id: 'sage',
    name: "Yashil o't",
    paper: '#F1F2EC',
    ink: '#26302A',
    muted: '#5b745f',
    line: '#D8DCD0',
    accent: '#4F6B57',
    surface: '#FBFBF7',
    dark: false,
  },
  blush: {
    id: 'blush',
    name: 'Gulpushti',
    paper: '#FBF1EE',
    ink: '#33211F',
    muted: '#806963',
    line: '#EFDCD6',
    accent: '#a05a53',
    surface: '#FFF9F7',
    dark: false,
  },
  midnight: {
    id: 'midnight',
    name: 'Yarim tun',
    paper: '#131A21',
    ink: '#F0E9DC',
    muted: '#A9A192',
    line: '#2C3742',
    accent: '#C9A227',
    surface: '#1A232C',
    dark: true,
  },
  terracotta: {
    id: 'terracotta',
    name: 'Terrakota',
    paper: '#F6EDE4',
    ink: '#33251C',
    muted: '#7e6554',
    line: '#E4D2C0',
    accent: '#ac4f2e',
    surface: '#FFFDF9',
    dark: false,
  },
  forest: {
    id: 'forest',
    name: "Qora yashil",
    paper: '#10201A',
    ink: '#EDE9DD',
    muted: '#9DA898',
    line: '#24382F',
    accent: '#C4A26A',
    surface: '#16281F',
    dark: true,
  },
  stone: {
    id: 'stone',
    name: 'Tosh',
    paper: '#F4F2EF',
    ink: '#22201D',
    muted: '#766b5d',
    line: '#DED9D2',
    accent: '#6B6560',
    surface: '#FFFFFF',
    dark: false,
  },
  plum: {
    id: 'plum',
    name: 'Olxo\'ri',
    paper: '#F6EFF3',
    ink: '#2C1B26',
    muted: '#7E6774',
    line: '#E7D6E0',
    accent: '#7C3A5C',
    surface: '#FFFAFC',
    dark: false,
  },
  indigo: {
    id: 'indigo',
    name: 'Indigo',
    paper: '#14192B',
    ink: '#EDEBE4',
    muted: '#9C9FB2',
    line: '#262D44',
    accent: '#B9B2C9',
    surface: '#1B2135',
    dark: true,
  },
  clay: {
    id: 'clay',
    name: 'Loy',
    paper: '#F3F0E6',
    ink: '#33301F',
    muted: '#716d57',
    line: '#E0DAC6',
    accent: '#706c34',
    surface: '#FDFBF3',
    dark: false,
  },
  sand: {
    id: 'sand',
    name: 'Qum',
    paper: '#EFE7DB',
    ink: '#2A2119',
    muted: '#746657',
    line: '#DCCFBE',
    accent: '#8A5F39',
    surface: '#FBF6EE',
    dark: false,
  },
  slate: {
    id: 'slate',
    name: 'Shifer',
    paper: '#20262B',
    ink: '#E9E5DE',
    muted: '#A29E97',
    line: '#333B41',
    accent: '#c48952',
    surface: '#272E34',
    dark: true,
  },
  swanGarden: {
    id: 'swanGarden',
    name: 'Swann Garden',
    paper: '#FAF0E5',
    ink: '#2D241F',
    muted: '#786c5e',
    line: '#E8DED0',
    accent: '#876931',
    surface: '#FFFFFF',
    dark: false,
  },
  starryNight: {
    id: 'starryNight',
    name: 'Starry Night',
    paper: '#E8EDF2',
    ink: '#1A1F2E',
    muted: '#5A6B7E',
    line: '#2D3E4F',
    accent: '#4A5A6E',
    surface: '#FFFFFF',
    dark: true,
  },
  ivoryBotanical: {
    id: 'ivoryBotanical',
    name: 'Ivory Botanical',
    paper: '#FAF7F5',
    ink: '#2B221D',
    muted: '#7d6f62',
    line: '#E3DFD8',
    accent: '#806d5b',
    surface: '#FFFFFF',
    dark: false,
  },
  blushEnvelope: {
    id: 'blushEnvelope',
    name: 'Blush Envelope',
    paper: '#FCF5F2',
    ink: '#3A2F2A',
    muted: '#7d6c62',
    line: '#E8D8D2',
    accent: '#96645f',
    surface: '#FFFFFF',
    dark: false,
  },
  floralBirds: {
    id: 'floralBirds',
    name: 'Floral Birds',
    paper: '#FFFFFF',
    ink: '#2C3E3C',
    muted: '#617c70',
    line: '#E8E8E0',
    accent: '#3f8256',
    surface: '#FFFFFF',
    dark: false,
  },
  pinkOval: {
    id: 'pinkOval',
    name: 'Pink Oval',
    paper: '#FAF8F9',
    ink: '#3A2F30',
    muted: '#85697e',
    line: '#E8E0E2',
    accent: '#9b5f78',
    surface: '#FFFFFF',
    dark: false,
  },
  ivoryArch: {
    id: 'ivoryArch',
    name: 'Ivory Arch',
    paper: '#FAF0E5',
    ink: '#2D241F',
    muted: '#786c5e',
    line: '#E8DED0',
    accent: '#896523',
    surface: '#FFFFFF',
    dark: false,
  },
  burgundyRomance: {
    id: 'burgundyRomance',
    name: 'Burgund vino',
    paper: '#260C14',
    ink: '#F4E7DB',
    muted: '#C2A090',
    line: '#4A1E2A',
    accent: '#C9A46A',
    surface: '#34121D',
    dark: true,
  },
  midnightGarden: {
    id: 'midnightGarden',
    name: "Tungi bog'",
    paper: '#0B1A1C',
    ink: '#EAF0E7',
    muted: '#9FB2A6',
    line: '#1E3534',
    accent: '#B9C7A8',
    surface: '#112424',
    dark: true,
  },
  blackTie: {
    id: 'blackTie',
    name: 'Black Tie',
    paper: '#0A0A0C',
    ink: '#F3EEE4',
    muted: '#B3AB9D',
    line: '#2A2825',
    accent: '#D2BD96',
    surface: '#141416',
    dark: true,
  },
  darkBotanical: {
    id: 'darkBotanical',
    name: "Qorong'i botanika",
    paper: '#0C1B14',
    ink: '#ECE6D6',
    muted: '#A3AC94',
    line: '#203528',
    accent: '#BCA57A',
    surface: '#13261C',
    dark: true,
  },
  velvetRomance: {
    id: 'velvetRomance',
    name: 'Baxmal',
    paper: '#1E0C16',
    ink: '#F4E3E2',
    muted: '#BFA0A6',
    line: '#3E1D2B',
    accent: '#D0A094',
    surface: '#2A121F',
    dark: true,
  },
  royalEmerald: {
    id: 'royalEmerald',
    name: 'Qirol zumrad',
    paper: '#06211A',
    ink: '#F2EBD9',
    muted: '#A9B8A4',
    line: '#143C2F',
    accent: '#D6B46C',
    surface: '#0B2C22',
    dark: true,
  },
  gothicEditorial: {
    id: 'gothicEditorial',
    name: 'Gotika',
    paper: '#0E0E10',
    ink: '#EDE8E1',
    muted: '#9F9A94',
    line: '#262528',
    accent: '#B9B2A6',
    surface: '#161518',
    dark: true,
  },
  midnightCelestial: {
    id: 'midnightCelestial',
    name: 'Yulduzli tun',
    paper: '#081128',
    ink: '#E8EBF5',
    muted: '#9AA4C4',
    line: '#1B2850',
    accent: '#CDB780',
    surface: '#0D1A3A',
    dark: true,
  },
  watercolorGarden: {
    id: 'watercolorGarden',
    name: 'Akvarel bog‘',
    paper: '#FBF5EC',
    ink: '#3B3031',
    muted: '#89726F',
    line: '#E9D8CC',
    accent: '#B46876',
    surface: '#FFFDF8',
    dark: false,
  },
  illustratedVenue: {
    id: 'illustratedVenue',
    name: 'Illyustratsiya pergamenti',
    paper: '#F6EFE1',
    ink: '#332F28',
    muted: '#877866',
    line: '#E2D4BC',
    accent: '#8D6A45',
    surface: '#FCF8EE',
    dark: false,
  },
  botanicalArt: {
    id: 'botanicalArt',
    name: 'Botanika varag‘i',
    paper: '#F8F5EC',
    ink: '#2C332B',
    muted: '#76806B',
    line: '#DFDDCD',
    accent: '#748657',
    surface: '#FFFDF6',
    dark: false,
  },
  coupleStory: {
    id: 'coupleStory',
    name: 'Sketchbuk',
    paper: '#FAF2E7',
    ink: '#3A2E29',
    muted: '#8A7367',
    line: '#E8D6C4',
    accent: '#AF6553',
    surface: '#FFFBF4',
    dark: false,
  },
  mediterraneanTile: {
    id: 'mediterraneanTile',
    name: 'O‘rta dengiz kafel',
    paper: '#FBF6EB',
    ink: '#22384A',
    muted: '#6D8392',
    line: '#D9E2E0',
    accent: '#C4763A',
    surface: '#FFFDF7',
    dark: false,
  },
  floralSketch: {
    id: 'floralSketch',
    name: 'Qalam eskiz',
    paper: '#F3EEE4',
    ink: '#39352F',
    muted: '#7D766C',
    line: '#DCD4C7',
    accent: '#97717D',
    surface: '#FBF8F2',
    dark: false,
  },
  vintagePainting: {
    id: 'vintagePainting',
    name: 'Antik moybo‘yoq',
    paper: '#EEE1C9',
    ink: '#2F2318',
    muted: '#7E6A52',
    line: '#D6C3A2',
    accent: '#986639',
    surface: '#F6EDD9',
    dark: false,
  },
  architecturalWash: {
    id: 'architecturalWash',
    name: 'Arxitektura siyohi',
    paper: '#F1EEE5',
    ink: '#283341',
    muted: '#6B7885',
    line: '#D4D8D8',
    accent: '#53768C',
    surface: '#FAF8F1',
    dark: false,
  },
  scallopRose: {
    id: 'scallopRose',
    name: 'Pushti die-cut',
    paper: '#E6CCC7',
    ink: '#482C34',
    muted: '#8A666D',
    line: '#D7B9B5',
    accent: '#A85667',
    surface: '#FFF8F0',
    dark: false,
  },
  modernArchSage: {
    id: 'modernArchSage',
    name: 'Zaytun ravoq',
    paper: '#E3DECE',
    ink: '#2B342D',
    muted: '#6C7467',
    line: '#CFC9B6',
    accent: '#B5643C',
    surface: '#FAF6EC',
    dark: false,
  },
  waveTerracotta: {
    id: 'waveTerracotta',
    name: 'Qum to‘lqini',
    paper: '#DBC5AD',
    ink: '#35271F',
    muted: '#7E6552',
    line: '#CBB299',
    accent: '#B25A3A',
    surface: '#FBF2E4',
    dark: false,
  },
  circleNavy: {
    id: 'circleNavy',
    name: 'Dengiz disco',
    paper: '#1E2B3A',
    ink: '#F3EBDD',
    muted: '#AEB8C0',
    line: '#324356',
    accent: '#D4AF6A',
    surface: '#F7F1E4',
    dark: true,
  },
  windowPlum: {
    id: 'windowPlum',
    name: 'Qatlamli olxo‘ri',
    paper: '#2A2438',
    ink: '#F4EFE6',
    muted: '#B5ACC2',
    line: '#3E3552',
    accent: '#D8B47C',
    surface: '#F7F1E7',
    dark: true,
  },
  editorialInkPaper: {
    id: 'editorialInkPaper',
    name: 'Jurnal siyohi',
    paper: '#F4F0E7',
    ink: '#171614',
    muted: '#6D6860',
    line: '#CFC8BA',
    accent: '#C74A2C',
    surface: '#FFFEFA',
    dark: false,
  },
  coverIvory: {
    id: 'coverIvory',
    name: 'Muqova kremi',
    paper: '#EFE6D8',
    ink: '#1D1A17',
    muted: '#6E655A',
    line: '#D6CBB9',
    accent: '#B62A3C',
    surface: '#FBF6EC',
    dark: false,
  },
  foldedRust: {
    id: 'foldedRust',
    name: 'Buklangan zang',
    paper: '#7A3E2D',
    ink: '#F7EFE2',
    muted: '#D8BFAE',
    line: '#9A5A45',
    accent: '#E4C48A',
    surface: '#F8F0E2',
    dark: true,
  },
  suzaniRuby: {
    id: 'suzaniRuby',
    name: 'Anor qirmizi',
    paper: '#FBF3E9',
    ink: '#3B1F24',
    muted: '#8A6A6B',
    line: '#E8D3C4',
    accent: '#B8323C',
    surface: '#FFFBF4',
    dark: false,
  },
  bukharaRoyal: {
    id: 'bukharaRoyal',
    name: 'Buxoro oltini',
    paper: '#132239',
    ink: '#F5E9CF',
    muted: '#B9AA8A',
    line: '#2A3B58',
    accent: '#C9A24B',
    surface: '#1B2E4B',
    dark: true,
  },
  samarkandTile: {
    id: 'samarkandTile',
    name: 'Registon feruzasi',
    paper: '#F3EEE3',
    ink: '#1E2C3A',
    muted: '#647383',
    line: '#D6D4C6',
    accent: '#1F5E96',
    surface: '#FBF8F0',
    dark: false,
  },
  orientalFloral: {
    id: 'orientalFloral',
    name: 'Anor guli',
    paper: '#F8EFE6',
    ink: '#3A2730',
    muted: '#8C6E72',
    line: '#EAD7CC',
    accent: '#BE5B6C',
    surface: '#FFF9F4',
    dark: false,
  },
  embroideryCotton: {
    id: 'embroideryCotton',
    name: 'Oltin kashta',
    paper: '#F5EEE2',
    ink: '#26201D',
    muted: '#79695E',
    line: '#DED1BE',
    accent: '#B02A2F',
    surface: '#FFFBF4',
    dark: false,
  },
  minimalGirih: {
    id: 'minimalGirih',
    name: 'Minimal girih',
    paper: '#F7F3EA',
    ink: '#182B33',
    muted: '#6E7F82',
    line: '#D8D6C8',
    accent: '#1E6D74',
    surface: '#FFFDF7',
    dark: false,
  },
  heritageLeather: {
    id: 'heritageLeather',
    name: 'Ipak muqova',
    paper: '#34211A',
    ink: '#F2E2C4',
    muted: '#BCA98E',
    line: '#54392C',
    accent: '#C9A24B',
    surface: '#F6EAD3',
    dark: true,
  },
  silkRoadSand: {
    id: 'silkRoadSand',
    name: 'Buyuk ipak yo‘li',
    paper: '#EFE3CF',
    ink: '#1F2B3C',
    muted: '#72695C',
    line: '#D8C8B0',
    accent: '#C2623C',
    surface: '#FAF3E6',
    dark: false,
  },
  ivoryPalace: {
    id: 'ivoryPalace',
    name: 'Saroy fil suyagi',
    paper: '#F7F1E4',
    ink: '#2E2A24',
    muted: '#857866',
    line: '#DDD0B8',
    accent: '#B08A4A',
    surface: '#FFFDF7',
    dark: false,
  },
  burgundyHall: {
    id: 'burgundyHall',
    name: 'Bordo saroy zali',
    paper: '#4A121B',
    ink: '#F3E3CB',
    muted: '#C9AC97',
    line: '#6B2530',
    accent: '#D9B36C',
    surface: '#5A1822',
    dark: true,
  },
  emeraldGarden: {
    id: 'emeraldGarden',
    name: 'Zumrad bog‘',
    paper: '#123A2E',
    ink: '#F1EAD6',
    muted: '#A9BCAE',
    line: '#235243',
    accent: '#D2B06A',
    surface: '#184536',
    dark: true,
  },
  goldenHeritage: {
    id: 'goldenHeritage',
    name: 'Oltin meros',
    paper: '#EAD9B6',
    ink: '#2F2114',
    muted: '#7C6240',
    line: '#D2BD92',
    accent: '#8F5E22',
    surface: '#F7EBCF',
    dark: false,
  },
  versaillesRomance: {
    id: 'versaillesRomance',
    name: 'Versal ishqi',
    paper: '#F3E5E1',
    ink: '#3A2A33',
    muted: '#8A6F7B',
    line: '#E2CBCB',
    accent: '#A56A7A',
    surface: '#FDF6F3',
    dark: false,
  },
  royalBlueCeremony: {
    id: 'royalBlueCeremony',
    name: 'Qirollik ko‘ki',
    paper: '#10243F',
    ink: '#EEF1F6',
    muted: '#A8B6C9',
    line: '#223A5C',
    accent: '#C9A45C',
    surface: '#172E4E',
    dark: true,
  },
  imperialPlum: {
    id: 'imperialPlum',
    name: 'Imperator olxo‘risi',
    paper: '#2A1C24',
    ink: '#F4E9DF',
    muted: '#BCA6AE',
    line: '#45303B',
    accent: '#D6A96A',
    surface: '#35232D',
    dark: true,
  },
  palaceStone: {
    id: 'palaceStone',
    name: 'Saroy toshi',
    paper: '#E9E4DA',
    ink: '#262B30',
    muted: '#6F757A',
    line: '#CFC8B8',
    accent: '#8C744A',
    surface: '#F8F5EE',
    dark: false,
  },
  pressWildflower: {
    id: 'pressWildflower',
    name: 'Yovvoyi gullar',
    paper: '#F7F1E2',
    ink: '#2E3125',
    muted: '#756F5C',
    line: '#E1D5BF',
    accent: '#A65E45',
    surface: '#FCF8EE',
    dark: false,
  },
  pressLavender: {
    id: 'pressLavender',
    name: 'Lavanda qog‘ozi',
    paper: '#F2EEF4',
    ink: '#322C3A',
    muted: '#796F86',
    line: '#DED5E4',
    accent: '#7C6196',
    surface: '#FBF9FC',
    dark: false,
  },
  pressRose: {
    id: 'pressRose',
    name: 'Bosilgan atirgul',
    paper: '#F8EEEA',
    ink: '#3A292B',
    muted: '#876B6C',
    line: '#E9D2CA',
    accent: '#A64F59',
    surface: '#FDF7F4',
    dark: false,
  },
  pressArchive: {
    id: 'pressArchive',
    name: 'Arxiv varag‘i',
    paper: '#F1E9D6',
    ink: '#2E291F',
    muted: '#796E57',
    line: '#D9CCAF',
    accent: '#7A5A33',
    surface: '#F9F3E4',
    dark: false,
  },
  pressMeadow: {
    id: 'pressMeadow',
    name: 'O‘tloq sargul',
    paper: '#F2F1E3',
    ink: '#2D3425',
    muted: '#727A5F',
    line: '#DAD9C2',
    accent: '#6C7B49',
    surface: '#FAF9EF',
    dark: false,
  },
  pressHerbarium: {
    id: 'pressHerbarium',
    name: 'Gerbaray',
    paper: '#F4EFE1',
    ink: '#283027',
    muted: '#6E776B',
    line: '#D7D3C2',
    accent: '#4F6654',
    surface: '#FBF8EF',
    dark: false,
  },
  pressVintage: {
    id: 'pressVintage',
    name: 'Vintage gul',
    paper: '#F1E5CE',
    ink: '#3A2C21',
    muted: '#856F57',
    line: '#DAC5A5',
    accent: '#9D5A53',
    surface: '#F9F0DF',
    dark: false,
  },
  pressGarden: {
    id: 'pressGarden',
    name: 'Tabiiy bog‘',
    paper: '#F6F3E7',
    ink: '#2F342A',
    muted: '#777C68',
    line: '#DDDAC8',
    accent: '#5F7454',
    surface: '#FCFAF2',
    dark: false,
  },
  waxIvory: {
    id: 'waxIvory',
    name: 'Mumli fil suyagi',
    paper: '#F6F0E4',
    ink: '#2A241F',
    muted: '#7C6E60',
    line: '#DDD0BD',
    accent: '#9E2B2B',
    surface: '#FCF8F0',
    dark: false,
  },
  waxHandmade: {
    id: 'waxHandmade',
    name: 'Qo‘l yasalgan qog‘oz',
    paper: '#E9DFCC',
    ink: '#2E2820',
    muted: '#7B6E5C',
    line: '#D3C4AC',
    accent: '#9C5B3D',
    surface: '#F8F1E3',
    dark: false,
  },
  waxVintage: {
    id: 'waxVintage',
    name: 'Vintage konvert',
    paper: '#EADCC3',
    ink: '#35281B',
    muted: '#806C52',
    line: '#D1BC9A',
    accent: '#7E3A2C',
    surface: '#F7ECD9',
    dark: false,
  },
  waxDeckle: {
    id: 'waxDeckle',
    name: 'Deckle qirrali qog‘oz',
    paper: '#EFE8DA',
    ink: '#2C2A24',
    muted: '#7A7365',
    line: '#D8CFBD',
    accent: '#6B5641',
    surface: '#FBF7EE',
    dark: false,
  },
  waxBurgundy: {
    id: 'waxBurgundy',
    name: 'Bordo mum muhr',
    paper: '#3A141A',
    ink: '#F4E8D6',
    muted: '#C3A99B',
    line: '#5B2730',
    accent: '#D7B276',
    surface: '#F7EFE2',
    dark: true,
  },
  waxFloral: {
    id: 'waxFloral',
    name: 'Gulli mum',
    paper: '#F7F1EA',
    ink: '#332A2C',
    muted: '#857377',
    line: '#E5D6D2',
    accent: '#A34E5A',
    surface: '#FCF8F4',
    dark: false,
  },
  waxRibbon: {
    id: 'waxRibbon',
    name: 'Lentali konvert',
    paper: '#F1EBE0',
    ink: '#2D2A26',
    muted: '#7B7265',
    line: '#D9CFBF',
    accent: '#66755F',
    surface: '#FBF7EF',
    dark: false,
  },
  waxHeritage: {
    id: 'waxHeritage',
    name: 'Meros maktubi',
    paper: '#EFE3CC',
    ink: '#30251A',
    muted: '#7E6C55',
    line: '#CEBA98',
    accent: '#7D3B2E',
    surface: '#F8EFDD',
    dark: false,
  },
  packVellum: {
    id: 'packVellum',
    name: 'Vellum varaq',
    paper: '#EFECE4',
    ink: '#2B2A26',
    muted: '#7A766B',
    line: '#D8D3C6',
    accent: '#8A7C5E',
    surface: '#FBF9F4',
    dark: false,
  },
  packRibbon: {
    id: 'packRibbon',
    name: 'Lentali qadoq',
    paper: '#F4EFE6',
    ink: '#2E2A24',
    muted: '#7E7464',
    line: '#DED4C2',
    accent: '#9C5B3C',
    surface: '#FCF9F2',
    dark: false,
  },
  packSuite: {
    id: 'packSuite',
    name: 'Kartalar to‘plami',
    paper: '#E8E1D4',
    ink: '#2A2925',
    muted: '#767065',
    line: '#D0C6B5',
    accent: '#3F5B52',
    surface: '#FBF7EE',
    dark: false,
  },
  packFloralEnv: {
    id: 'packFloralEnv',
    name: 'Gulli konvert',
    paper: '#F6ECEC',
    ink: '#33282B',
    muted: '#836D72',
    line: '#E7D5D5',
    accent: '#A4515C',
    surface: '#FFF9F7',
    dark: false,
  },
  packOverlay: {
    id: 'packOverlay',
    name: 'Shisha panel',
    paper: '#E9E3DA',
    ink: '#2B2824',
    muted: '#7B7267',
    line: '#D5CBBE',
    accent: '#7A5A3E',
    surface: '#F9F5EE',
    dark: false,
  },
  packFolder: {
    id: 'packFolder',
    name: 'Hashamatli papka',
    paper: '#E5E9E3',
    ink: '#26302B',
    muted: '#6B7A71',
    line: '#CBD4CD',
    accent: '#42645B',
    surface: '#F8FAF6',
    dark: false,
  },
  packFolded: {
    id: 'packFolded',
    name: 'Buklangan karta',
    paper: '#F1E7D7',
    ink: '#30271D',
    muted: '#7E6C57',
    line: '#DCCCB3',
    accent: '#9A4B34',
    surface: '#FBF4E8',
    dark: false,
  },
  packRoyal: {
    id: 'packRoyal',
    name: 'Qirollik stansiyasi',
    paper: '#1F2A3C',
    ink: '#F2E6CE',
    muted: '#B5AA93',
    line: '#364359',
    accent: '#D0AC6C',
    surface: '#F6EEDD',
    dark: true,
  },
};

export const PALETTE_LIST: Palette[] = Object.values(PALETTES);

export const FONTS: Record<DisplayFontId, { name: string; family: string; note: string }> = {
  cormorant: {
    name: 'Cormorant',
    family: "'Cormorant Garamond', 'Times New Roman', Georgia, serif",
    note: 'Klassik serif — to\'y va tantanalar uchun',
  },
  jost: {
    name: 'Jost',
    family: "'Jost', 'Inter', sans-serif",
    note: 'Geometrik sans — zamonaviy va yengil',
  },
  inter: {
    name: 'Inter',
    family: "'Inter', system-ui, sans-serif",
    note: 'Neytral sans — korporativ va minimal',
  },
};

export interface LayoutMeta {
  id: LayoutId;
  name: string;
  description: string;
  /** Aspect ratio of the invitation canvas, used by the preview frame. */
  aspect: 'portrait' | 'landscape';
  supports: string[];
}

export const LAYOUTS: LayoutMeta[] = [
  {
    id: 'classic-frame',
    name: 'Klassik ramka',
    description: "Ikki ingichka ramka, markazlashgan serif tipografiya va monogramma.",
    aspect: 'portrait',
    supports: ['monogram', 'ornament', 'photo'],
  },
  {
    id: 'editorial-split',
    name: 'Jurnal bo\'linishi',
    description: "Assimetrik ikki ustun: surat chapda, tafsilotlar o'ngda.",
    aspect: 'portrait',
    supports: ['photo', 'program'],
  },
  {
    id: 'photo-overlay',
    name: 'Surat ustida',
    description: "To'liq qoplovchi surat va pastda joylashgan matn bloki.",
    aspect: 'portrait',
    supports: ['photo', 'ornament'],
  },
  {
    id: 'minimal-type',
    name: 'Faqat harf',
    description: "Katta tipografika, bezaksiz, qat'iy panjara asosidagi kompozitsiya.",
    aspect: 'portrait',
    supports: ['type-scale'],
  },
  {
    id: 'floral-arch',
    name: 'Gul ravoq',
    description: "Ravoq shakli, halqalar va gulli bezak bilan o'ralgan markaz.",
    aspect: 'portrait',
    supports: ['ornament', 'rings'],
  },
  {
    id: 'program-timeline',
    name: 'Dastur chizig\'i',
    description: "Vertikal vaqt chizig'i — marosim dasturi asosiy element.",
    aspect: 'portrait',
    supports: ['program', 'photo'],
  },
  {
    id: 'duotone-band',
    name: 'Rangli polosa',
    description: "Katta rangli polosa, yon tomonga burilgan ismlar va kontrast.",
    aspect: 'portrait',
    supports: ['accent-block'],
  },
  {
    id: 'letterpress',
    name: 'Tipo bosma',
    description: "Kichik bosh harflar, nozik chiziqlar va ikki ustunli tafsilotlar.",
    aspect: 'portrait',
    supports: ['rules', 'two-columns'],
  },
  {
    id: 'night-gold',
    name: 'Tun va oltin',
    description: "Qorong'i fon, oltin chiziqlar, tantanali va hashamatli kayfiyat.",
    aspect: 'portrait',
    supports: ['dark', 'ornament'],
  },
  {
    id: 'grid-poster',
    name: 'Shveytsariya plakati',
    description: "Raqamlangan panjara, katta sarlavha va qat'iy tekislash.",
    aspect: 'portrait',
    supports: ['grid', 'numbers'],
  },
  {
    id: 'card-qr',
    name: 'Karta va kod',
    description: "Qog'oz karta hissi, burchakda QR va RSVP bloki.",
    aspect: 'portrait',
    supports: ['qr', 'rsvp'],
  },
  {
    id: 'ribbon',
    name: 'Lenta',
    description: "Diagonal lenta motivi, yumshoq ramka va naqshli sarlavha.",
    aspect: 'portrait',
    supports: ['ornament', 'diagonal'],
  },
  {
    id: 'mosaic-collage',
    name: 'Kollaj',
    description: "Uch suratdan iborat assimetrik mozaika, ismlaruning ichida.",
    aspect: 'portrait',
    supports: ['photo', 'grid'],
  },
  {
    id: 'vertical-spine',
    name: 'Vertikal umurtqa',
    description: "Yon tomonga burilgan sarlavha va ingichka matn ustuni.",
    aspect: 'portrait',
    supports: ['type-scale', 'rules'],
  },
  {
    id: 'ticket-stub',
    name: 'Chipta',
    description: "Perforatsiya chizig'i bilan ajratilgan chipta va kirish taloni.",
    aspect: 'portrait',
    supports: ['qr', 'numbers'],
  },
  {
    id: 'index-list',
    name: 'Indeks',
    description: "Raqamlangan mazmun ro'yxati — suratsiz, faqat matn va chiziqlar.",
    aspect: 'portrait',
    supports: ['type-scale', 'two-columns'],
  },
];

export function layoutMeta(id: LayoutId): LayoutMeta {
  return LAYOUTS.find((layout) => layout.id === id) ?? LAYOUTS[0];
}

/** Template photography shipped with the studio. */
export const TEMPLATE_PHOTOS = {
  cover: '/images/couple.jpg',
  portrait: '/images/couple.jpg',
  secondary: '/images/florals.jpg',
} as const;

interface TemplateSeed {
  id: string;
  name: string;
  category: CategoryId;
  layout: LayoutId;
  palette: string;
  font: DisplayFontId;
  photo: 'cover' | 'portrait' | 'secondary';
  description: string;
  traits: string[];
  /** Real video template: its own film plays muted behind the opening. */
  video?: boolean;
  /** Optional original music track for the invitation. */
  audio?: boolean;
  threeD: ThreeDMode;
  style?: DesignStyleId;
  featured?: boolean;
}

/** 104 uniquely designed templates. Each template has its own:
 * - Individual layout and composition
 * - Individual color palette
 * - Individual typography
 * - Individual decorative elements
 * - Individual animation style
 * - Individual opening experience
 * - Individual visual atmosphere
 * - Individual mobile design
 * - Individual user experience
 *
 * No two templates share the same layout/palette/font/photo combination.
 * Redesigned to follow all 15 design standards from the MAQSAD document.
 */

const SEED_DATE = '2026-01-01T00:00:00.000Z';

/** Luxury Editorial designs */
const luxuryEditorial: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Luxury Editorial',
  designs: [
    {
      id: 'lux-editorial-01',
      name: 'Luxury Editorial: Oqshom',
      category: 'nikoh',
      layout: 'editorial-split',
      palette: 'midnight',
      font: 'cormorant',
      photo: 'cover',
      description: "Tungi osmon fonida, oltin chiziqlar va ijrali tafsilotlar — yuqori safar to'y kompozitsiyasi.",
      traits: ['Luxury', 'Editorial', 'Oltin', 'Serif'],
      threeD: 'envelope',
    },
    {
      id: 'lux-editorial-02',
      name: 'Luxury Editorial: Zarafshon',
      category: 'nikoh',
      layout: 'night-gold',
      palette: 'forest',
      font: 'cormorant',
      photo: 'cover',
      description: "Qora fon, oltin aksentlar va ajraliqgarlik — maxsus yujevga to'y.",
      traits: ['Luxury', 'Editorial', 'Oltin', 'Qora fon'],
      threeD: 'book',
    },
    {
      id: 'lux-editorial-03',
      name: 'Luxury Editorial: Nur',
      category: 'fotiha',
      layout: 'letterpress',
      palette: 'plum',
      font: 'cormorant',
      photo: 'secondary',
      description: "Olxo'ri rangi, tipografik bospa uslubi va pastki elementlar — nafis fotiha.",
      traits: ['Luxury', 'Editorial', 'Tipografika', 'Nafis'],
      threeD: 'none',
    },
    {
      id: 'lux-editorial-04',
      name: 'Luxury Editorial: Ziyofat',
      category: 'qiz-uzatish',
      layout: 'floral-arch',
      palette: 'terracotta',
      font: 'cormorant',
      photo: 'secondary',
      description: "Terrakota fon, gullar va halqalar — shaxsiy va ijrali marosim.",
      traits: ['Luxury', 'Floral', 'Terrakotta', 'Shaxsiy'],
      threeD: 'none',
    },
  ],
};

/** Royal Classic designs */
const royalClassic: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Royal Classic',
  designs: [
    {
      id: 'royal-classic-01',
      name: 'Royal Classic: Oqshom',
      category: 'nikoh',
      layout: 'classic-frame',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'cover',
      description: "Sofrang ivory rang, ikki ingichka ramka va markazlashgan monogramma — klassik sulton uslub.",
      traits: ['Royal', 'Classic', 'Monogramma', 'Klassik'],
      threeD: 'envelope',
    },
    {
      id: 'royal-classic-02',
      name: 'Royal Classic: Fotiha',
      category: 'fotiha',
      layout: 'classic-frame',
      palette: 'sand',
      font: 'cormorant',
      photo: 'secondary',
      description: "Qum rangli ikki ingichka, moddatsiz kompozitsiya va monogramma.",
      traits: ['Royal', 'Classic', 'Monogramma', 'Qum'],
      threeD: 'envelope',
    },
    {
      id: 'royal-classic-03',
      name: 'Royal Classic: Yigitlik',
      category: 'sunnat',
      layout: 'letterpress',
      palette: 'indigo',
      font: 'cormorant',
      photo: 'cover',
      description: "Chuqur indigo fermuarlari, kichik harflar va tipanaviy chiziqlar.",
      traits: ['Royal', 'Classic', 'Indigo', 'Tungan'],
      threeD: 'envelope',
    },
  ],
};

/** Minimalist designs */
const minimalist: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Minimalist',
  designs: [
    {
      id: 'minimal-01',
      name: 'Minimalist: Soykina',
      category: 'nikoh',
      layout: 'minimal-type',
      palette: 'stone',
      font: 'jost',
      photo: 'cover',
      description: "Toza stone rang, katta harflar, bo'shliq — zamonaviy minimalizm.",
      traits: ['Minimal', 'Tipografik', 'Toza', 'Bezaksiz'],
      threeD: 'none',
    },
    {
      id: 'minimal-02',
      name: 'Minimalist: Fotiha',
      category: 'fotiha',
      layout: 'minimal-type',
      palette: 'sand',
      font: 'inter',
      photo: 'secondary',
      description: "Qum raqamli, katta tipografika, yaxlit matn — sans serif elegance.",
      traits: ['Minimal', 'Sans', 'Qum', 'Tipografik'],
      threeD: 'none',
    },
    {
      id: 'minimal-03',
      name: 'Minimalist: Bitiruv',
      category: 'bitiruv',
      layout: 'minimal-type',
      palette: 'forest',
      font: 'jost',
      photo: 'cover',
      description: "Yashil forest rang, katta harflar va aniq chiziqlar — tâmol.",
      traits: ['Minimal', 'Yashil', 'Táo1', 'Aniq chiziq'],
      threeD: 'none',
    },
    {
      id: 'minimal-04',
      name: 'Minimalist: Nahor',
      category: 'nahor-oshi',
      layout: 'minimal-type',
      palette: 'clay',
      font: 'inter',
      photo: 'secondary',
      description: "Loy rangi sans serif uslub — keng bo'shliq va oʻqilir.",
      traits: ['Minimal', 'Loy', 'Sans', 'Tong'],
      threeD: 'none',
    },
  ],
};

/** Botanical Garden designs */
const botanical: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Botanical Garden',
  designs: [
    {
      id: 'botanical-01',
      name: 'Botanical Garden: Oqshom',
      category: 'nikoh',
      layout: 'floral-arch',
      palette: 'sage',
      font: 'cormorant',
      photo: 'secondary',
      description: "Yashil sage fon, gullar va ravoq — tabiiy ochilayotgan marosim.",
      traits: ['Botanical', 'Gullar', 'Ravoq', 'Tabiat'],
      threeD: 'book',
    },
    {
      id: 'botanical-02',
      name: 'Botanical Garden: Fotiha',
      category: 'fotiha',
      layout: 'floral-arch',
      palette: 'blush',
      font: 'cormorant',
      photo: 'secondary',
      description: "Gulpushti fon, ravoq va halqalar — iliq fotiha kompozitsiyasi.",
      traits: ['Botanical', 'Gullar', 'Ravoq', 'Iliq rang'],
      threeD: 'none',
    },
    {
      id: 'botanical-03',
      name: 'Botanical Garden: Qiz uzatish',
      category: 'qiz-uzatish',
      layout: 'vertical-spine',
      palette: 'sage',
      font: 'cormorant',
      photo: 'portrait',
      description: "Vertikal ustun, gullar va yashil sans — maydon tartibi.",
      traits: ['Botanical', 'Vertikal', 'Mayin', 'Yashil'],
      threeD: 'none',
    },
  ],
};

/** Modern Architecture designs */
const modernArch: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Modern Architecture',
  designs: [
    {
      id: 'arch-01',
      name: 'Modern Architecture: Oqshom',
      category: 'nikoh',
      layout: 'grid-poster',
      palette: 'indigo',
      font: 'jost',
      photo: 'cover',
      description: "Indigo fon, raqamlangan panjara va katta sarlavha -- arxitektura sezari.",
      traits: ['Architecture', 'Grid', 'Indigo', 'Geometrik'],
      threeD: 'book',
    },
    {
      id: 'arch-02',
      name: 'Modern Architecture: Fotiha',
      category: 'fotiha',
      layout: 'grid-poster',
      palette: 'stone',
      font: 'inter',
      photo: 'secondary',
      description: "Tosh panel, raqamlar va toza tipografiya -- mimari minimal.",
      traits: ['Architecture', 'Grid', 'Stone', 'Minimal'],
      threeD: 'none',
    },
    {
      id: 'arch-03',
      name: 'Modern Architecture: Korporativ',
      category: 'korporativ',
      layout: 'vertical-spine',
      palette: 'slate',
      font: 'inter',
      photo: 'cover',
      description: "Grafit ustun, raqamlar va aniq tafsilotlar -- korporativ vizual.",
      traits: ['Architecture', 'Vertikal', 'Biznes', 'Grafit'],
      threeD: 'none',
    },
  ],
};

/** Cinematic Wedding designs */
const cinematic: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Cinematic Wedding',
  designs: [
    {
      id: 'cinematic-01',
      name: 'Cinematic Wedding: Oqshom',
      category: 'nikoh',
      layout: 'night-gold',
      palette: 'midnight',
      font: 'cormorant',
      photo: 'cover',
      description: "Kino tajmini: qorong'i fon, oltin chiziqlar va emotiv ta\'silotlar.",
      traits: ['Cinematic', 'Night-gold', 'Oltin', 'Emotiv'],
      threeD: 'envelope',
    },
    {
      id: 'cinematic-02',
      name: 'Cinematic Wedding: Zarafshon',
      category: 'nikoh',
      layout: 'program-timeline',
      palette: 'forest',
      font: 'cormorant',
      photo: 'cover',
      description: "Dastur chizig'i bilan kinoye marosim -- har bir bosqich kinolar ko'rinihida.",
      traits: ['Cinematic', 'Timeline', 'Dastur', 'Yashil'],
      threeD: 'book',
    },
    {
      id: 'cinematic-03',
      name: 'Cinematic Wedding: Fotiha',
      category: 'fotiha',
      layout: 'photo-overlay',
      palette: 'plum',
      font: 'inter',
      photo: 'cover',
      description: "Surat ustida nafis tipografika -- kinoyada hamkorlik.",
      traits: ['Cinematic', 'Photo-overlay', 'Plum', 'Tipografika'],
      threeD: 'none',
    },
  ],
};

/** Vintage Romance designs */
const vintage: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Vintage Romance',
  designs: [
    {
      id: 'vintage-01',
      name: 'Vintage Romance: Oqshom',
      category: 'nikoh',
      layout: 'letterpress',
      palette: 'plum',
      font: 'cormorant',
      photo: 'cover',
      description: "Tipograflik bospa uslub, olxo'ri rang va nozik chiziqlar -- qadimiy romance.",
      traits: ['Vintage', 'Letterpress', 'Plum', 'Romance'],
      threeD: 'envelope',
    },
    {
      id: 'vintage-02',
      name: 'Vintage Romance: Fotiha',
      category: 'fotiha',
      layout: 'duotone-band',
      palette: 'indigo',
      font: 'cormorant',
      photo: 'secondary',
      description: "Chuqur indigo va kumush polosa -- likvidoz hal.",
      traits: ['Vintage', 'Duotone', 'Indigo', 'Kumush'],
      threeD: 'none',
    },
    {
      id: 'vintage-03',
      name: 'Vintage Romance: Yigitlik',
      category: 'sunnat',
      layout: 'ticket-stub',
      palette: 'sand',
      font: 'jost',
      photo: 'cover',
      description: "Qumrang chipta uslub -- sodda va samarqand.",
      traits: ['Vintage', 'Chipta', 'Qum', 'Sodda'],
      threeD: 'none',
    },
  ],
};

/** European Elegance designs */
const european: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'European Elegance',
  designs: [
    {
      id: 'european-01',
      name: 'European Elegance: Oqshom',
      category: 'nikoh',
      layout: 'classic-frame',
      palette: 'sand',
      font: 'cormorant',
      photo: 'cover',
      description: "Ivory sand rang, monogramma va ajraliqgarlik -- Avropa elegantliligiga nos.",
      traits: ['European', 'Elegant', 'Sand', 'Monogramma'],
      threeD: 'envelope',
    },
    {
      id: 'european-02',
      name: 'European Elegance: Fotiha',
      category: 'fotiha',
      layout: 'night-gold',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'secondary',
      description: "Sofrang ivory, qorong'i fon va oltin chiziqlar -- navbahor elegance.",
      traits: ['European', 'Elegant', 'Ivory', 'Night-gold'],
      threeD: 'envelope',
    },
    {
      id: 'european-03',
      name: 'European Elegance: Yubiley',
      category: 'yubiley',
      layout: 'grid-poster',
      palette: 'forest',
      font: 'cormorant',
      photo: 'secondary',
      description: "Yashil forest panel, oltin raqamlar -- yubileyni navbahor ega.",
      traits: ['European', 'Elegant', 'Forest', 'Gold'],
      threeD: 'book',
    },
  ],
};

/** Floral Illustration designs */
const floral: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Floral Illustration',
  designs: [
    {
      id: 'floral-01',
      name: 'Floral Illustration: Oqshom',
      category: 'nikoh',
      layout: 'mosaic-collage',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'cover',
      description: "Uch suratli kollaj, ivory fon, ismlar ramka ichida -- tarjimali illusracia.",
      traits: ['Floral', 'Kollaj', 'Ivory', 'Illustrasiya'],
      threeD: 'envelope',
    },
    {
      id: 'floral-02',
      name: 'Floral Illustration: Fotiha',
      category: 'fotiha',
      layout: 'mosaic-collage',
      palette: 'blush',
      font: 'cormorant',
      photo: 'portrait',
      description: "Yumshoq kollaj, blush rang --unashtiruv illusracjiasi.",
      traits: ['Floral', 'Kollaj', 'Blush', 'Illustrasiya'],
      threeD: 'none',
    },
    {
      id: 'floral-03',
      name: 'Floral Illustration: Qiz uzatish',
      category: 'qiz-uzatish',
      layout: 'floral-arch',
      palette: 'sand',
      font: 'inter',
      photo: 'secondary',
      description: "Qum rangli kollaj -- maydoni todshirilib ketayotgan joylar.",
      traits: ['Floral', 'Kollaj', 'Qum', 'Iliq'],
      threeD: 'none',
    },
  ],
};

/** Black & White designs */
const bnw: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Black & White',
  designs: [
    {
      id: 'bnw-01',
      name: 'Black & White: Oqshom',
      category: 'nikoh',
      layout: 'ticket-stub',
      palette: 'midnight',
      font: 'cormorant',
      photo: 'cover',
      description: "Qora fon, oq chiziqlar va minimalism -- classik black & white.",
      traits: ['B&W', 'Midnight', 'Minimal', 'Qora/Oq'],
      threeD: 'book',
    },
    {
      id: 'bnw-02',
      name: 'Black & White: Fotiha',
      category: 'fotiha',
      layout: 'duotone-band',
      palette: 'slate',
      font: 'inter',
      photo: 'secondary',
      description: "Shifter slate polosa va bironga elementlar -- toza vizual.",
      traits: ['B&W', 'Duotone', 'Slate', 'Toza'],
      threeD: 'none',
    },
    {
      id: 'bnw-03',
      name: 'Black & White: Bitiruv',
      category: 'bitiruv',
      layout: 'index-list',
      palette: 'stone',
      font: 'jost',
      photo: 'cover',
      description: "Tosh rang -- raqamlanganroq, sans serif modular.",
      traits: ['B&W', 'Stone', 'Modular', 'Raqamlar'],
      threeD: 'none',
    },
  ],
};

/** Contemporary Art designs */
const contemporary: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Contemporary Art',
  designs: [
    {
      id: 'contemp-01',
      name: 'Contemporary Art: Oqshom',
      category: 'nikoh',
      layout: 'mosaic-collage',
      palette: 'midnight',
      font: 'jost',
      photo: 'portrait',
      description: "Moderner vizual: qora fon, uch surat va oltin aksentlar.",
      traits: ['Art', 'Contemporary', 'Midnight', 'Portrait', 'Oltin'],
      threeD: 'book',
    },
    {
      id: 'contemp-02',
      name: 'Contemporary Art: Fotiha',
      category: 'fotiha',
      layout: 'vertical-spine',
      palette: 'terracotta',
      font: 'cormorant',
      photo: 'secondary',
      description: "Terrakotta ustun, kichik harflar va iliq elementlar -- san'at.",
      traits: ['Art', 'Terracotta', 'Vertikal', 'Iliq'],
      threeD: 'none',
    },
    {
      id: 'contemp-03',
      name: 'Contemporary Art: Korporativ',
      category: 'korporativ',
      layout: 'mosaic-collage',
      palette: 'slate',
      font: 'inter',
      photo: 'cover',
      description: "Grafit jamoa suratlar -- korporativ san'at.",
      traits: ['Art', 'Slate', 'Jamoa', 'Biznes'],
      threeD: 'none',
    },
  ],
};

/** Luxury Gold designs */
const luxuryGold: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Luxury Gold',
  designs: [
    {
      id: 'gold-01',
      name: 'Luxury Gold: Oqshom',
      category: 'nikoh',
      layout: 'night-gold',
      palette: 'slate',
      font: 'cormorant',
      photo: 'cover',
      description: "Premium: yuqori yashil va oltin -- sultan uslubi.",
      traits: ['Luxury', 'Gold', 'Forest', 'Premium'],
      threeD: 'envelope',
    },
    {
      id: 'gold-02',
      name: 'Luxury Gold: Yubiley',
      category: 'yubiley',
      layout: 'letterpress',
      palette: 'stone',
      font: 'cormorant',
      photo: 'secondary',
      description: "Nozik chiziqlar va kichik bosh harflar -- vazmin hashamat.",
      traits: ['Luxury', 'Gold', 'Stone', 'Vazmin'],
      threeD: 'envelope',
    },
    {
      id: 'gold-03',
      name: 'Luxury Gold: Mukofot',
      category: 'korporativ',
      layout: 'night-gold',
      palette: 'indigo',
      font: 'cormorant',
      photo: 'cover',
      description: "Mukofot kechasi uchun qorong'i fon va oltin chiziqlar.",
      traits: ['Luxury', 'Gold', 'Indigo', 'Mukofot'],
      threeD: 'book',
    },
  ],
};

/** Mediterranean designs */
const mediterranean: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Mediterranean',
  designs: [
    {
      id: 'med-01',
      name: 'Mediterranean: Oqshom',
      category: 'nikoh',
      layout: 'editorial-split',
      palette: 'terracotta',
      font: 'cormorant',
      photo: 'cover',
      description: "Terrakota fond, ijrali tafsilotlar -- Akdeniz stilidir.",
      traits: ['Mediterranean', 'Terracotta', 'Editorial', 'Akdeniz'],
      threeD: 'envelope',
    },
    {
      id: 'med-02',
      name: 'Mediterranean: Fotiha',
      category: 'fotiha',
      layout: 'photo-overlay',
      palette: 'sand',
      font: 'inter',
      photo: 'cover',
      description: "Akdeniz ovabozligi: qum rangli va ochiq vizual.",
      traits: ['Mediterranean', 'Sand', 'Photo-overlay', 'Ochiq'],
      threeD: 'none',
    },
    {
      id: 'med-03',
      name: 'Mediterranean: Nikoh sovg\'alari',
      category: 'nikoh',
      layout: 'mosaic-collage',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'secondary',
      description: "Ivory mozaik -- toxli suratlar va ijrali arranger.",
      traits: ['Mediterranean', 'Ivory', 'Kollaj', 'Sovg\'alar'],
      threeD: 'envelope',
    },
  ],
};

/** Traditional Uzbek designs */
const traditionalUzbek: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Traditional Uzbek',
  designs: [
    {
      id: 'uzbek-01',
      name: 'Traditional Uzbek: Oqshom',
      category: 'nikoh',
      layout: 'vertical-spine',
      palette: 'sage',
      font: 'cormorant',
      photo: 'cover',
      description: "Soviy folk vizual: yashil ostun va traditional elementlar.",
      traits: ['Uzbek', 'Traditional', 'Vertikal', 'Yashil', 'Folklor'],
      threeD: 'envelope',
    },
    {
      id: 'uzbek-02',
      name: 'Traditional Uzbek: Fotiha',
      category: 'fotiha',
      layout: 'classic-frame',
      palette: 'plum',
      font: 'cormorant',
      photo: 'secondary',
      description: "Olxo'ri rang klassik ramka -- markaziy asia elegance.",
      traits: ['Uzbek', 'Traditional', 'Plum', 'Classic'],
      threeD: 'envelope',
    },
    {
      id: 'uzbek-03',
      name: 'Traditional Uzbek: Yubiley',
      category: 'yubiley',
      layout: 'ticket-stub',
      palette: 'indigo',
      font: 'jost',
      photo: 'cover',
      description: "Indigo chipta uslub -- tojikiyat va sadaqat.",
      traits: ['Uzbek', 'Traditional', 'Indigo', 'Chipta'],
      threeD: 'none',
    },
  ],
};

/** Interactive Invitation designs */
const interactive: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Interactive',
  designs: [
    {
      id: 'interactive-01',
      name: 'Interactive: Oqshom',
      category: 'nikoh',
      layout: 'card-qr',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'cover',
      description: "QR kodli karta format -- mehmonlar uchun interaktiv tajriba.",
      traits: ['Interactive', 'QR', 'Card', 'Mehmon'],
      threeD: 'none',
    },
    {
      id: 'interactive-02',
      name: 'Interactive: Fotiha',
      category: 'fotiha',
      layout: 'card-qr',
      palette: 'blush',
      font: 'inter',
      photo: 'secondary',
      description: "Blush rangli QR karti -- sodda interaktivlik.",
      traits: ['Interactive', 'QR', 'Card', 'Blush'],
      threeD: 'none',
    },
    {
      id: 'interactive-03',
      name: 'Interactive: Nahor oshi',
      category: 'nahor-oshi',
      layout: 'index-list',
      palette: 'sand',
      font: 'inter',
      photo: 'secondary',
      description: "Tong girosi mozaik interaktiv xizmatlar bilan.",
      traits: ['Interactive', 'Tong', 'Mozaik', 'Dastur'],
      threeD: 'none',
    },
  ],
};

/** Custom Event designs */
const custom: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Custom Event',
  designs: [
    {
      id: 'custom-01',
      name: 'Custom Event: Oqshom',
      category: 'boshqa',
      layout: 'index-list',
      palette: 'clay',
      font: 'cormorant',
      photo: 'cover',
      description: "Universal tashkil — har qanday maxsus kun uchun mos.",
      traits: ['Custom', 'Universal', 'Clay', 'Soatlik'],
      threeD: 'envelope',
    },
    {
      id: 'custom-02',
      name: 'Custom Event: Korporativ',
      category: 'korporativ',
      layout: 'duotone-band',
      palette: 'midnight',
      font: 'inter',
      photo: 'cover',
      description: "Qat'iy midnight polosa va korporativ elementlar.",
      traits: ['Custom', 'Korporativ', 'Midnight', 'Duotone'],
      threeD: 'none',
    },
    {
      id: 'custom-03',
      name: 'Custom Event: Sunnat to\'yi',
      category: 'sunnat',
      layout: 'photo-overlay',
      palette: 'forest',
      font: 'jost',
      photo: 'cover',
      description: "Yashil fon va sunnat elementlari -- holidir.",
      traits: ['Custom', 'Sunnat', 'Forest', 'Photo'],
      threeD: 'none',
    },
  ],
};

/** Floral Luxury designs */
const floralLuxury: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Floral Luxury',
  designs: [
    {
      id: 'floral-luxury-01',
      name: 'Floral Luxury: Oqshom',
      category: 'nikoh',
      layout: 'floral-arch',
      palette: 'ivory',
      font: 'cormorant',
      photo: 'cover',
      description: "Ivory fon, nafis gullar, oltin dekorlar, premium serif tipografika — yuqori miqyos to'y kompozitsiyasi.",
      traits: ['Floral', 'Luxury', 'Gullar', 'Serif'],
      threeD: 'envelope',
    },
    {
      id: 'floral-luxury-02',
      name: 'Floral Luxury: Fotiha',
      category: 'fotiha',
      layout: 'classic-frame',
      palette: 'blush',
      font: 'cormorant',
      photo: 'secondary',
      description: "Atlas bantlar, katta dekorativ ribbon, nafis ramkalar, nozik ranglar — iliq fotiha taklifnoması.",
      traits: ['Floral', 'Luxury', 'Ribbon', 'Atlas'],
      threeD: 'envelope',
    },
  ],
};

/** Embossed Wedding designs */
const embossedWedding: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Embossed Wedding',
  designs: [
    {
      id: 'embossed-wedding-01',
      name: 'Embossed Wedding: Oqshom',
      category: 'nikoh',
      layout: 'floral-arch',
      palette: 'plum',
      font: 'cormorant',
      photo: 'cover',
      description: "Qog'ozga bo'rtilgan gullar, minimal kompozitsiya, realistik qog'oz teksturasi — samarqand sultonnama uslubi.",
      traits: ['Embossed', 'Qogoz', 'Gullar', 'Minimal'],
      threeD: 'envelope',
    },
    {
      id: 'embossed-wedding-02',
      name: 'Embossed Wedding: Fotiha',
      category: 'fotiha',
      layout: 'classic-frame',
      palette: 'indigo',
      font: 'cormorant',
      photo: 'secondary',
      description: "Chuqur indigo va kumush polosa — likvidoz hal, qog'oz tekstura bilan.",
      traits: ['Embossed', 'Indigo', 'Kumush', 'Duotone'],
      threeD: 'none',
    },
  ],
};

/** Coquette Romance designs */
const coquetteRomance: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Coquette Romance',
  designs: [
    {
      id: 'coquette-01',
      name: 'Coquette Romance: Oqshom',
      category: 'nikoh',
      layout: 'mosaic-collage',
      palette: 'sand',
      font: 'cormorant',
      photo: 'cover',
      description: "Atlas bantlar, katta dekorativ ribbon, nafis ramkalar, nozik ranglar — coquette stil.",
      traits: ['Coquette', 'Ribbon', 'Atlas', 'Gullar'],
      threeD: 'envelope',
    },
    {
      id: 'coquette-02',
      name: 'Coquette Romance: Fotiha',
      category: 'fotiha',
      layout: 'vertical-spine',
      palette: 'blush',
      font: 'inter',
      photo: 'secondary',
      description: "Diagonal sarlavha, yumshoq ranglar, nafis elementlar — romanç uslubi.",
      traits: ['Coquette', 'Diagonal', 'Blush', 'Iliq'],
      threeD: 'none',
    },
  ],
};

/** Botanical Garden designs (new variants) */
const botanicalGardenNew: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Botanical Garden',
  designs: [
    {
      id: 'botanical-new-01',
      name: "Botanical Garden: O'rmon ravoqi",
      category: 'nikoh',
      layout: 'floral-arch',
      palette: 'forest',
      font: 'cormorant',
      photo: 'secondary',
      description: "Yashil forest rang, gullar va ravoq — tabiiy ochilayotgan marosim, yangi tartib.",
      traits: ['Botanical', 'Gullar', 'Ravoq', 'Yashil', 'Yangi'],
      threeD: 'book',
    },
    {
      id: 'botanical-new-02',
      name: 'Botanical Garden: Jurnal',
      category: 'fotiha',
      layout: 'editorial-split',
      palette: 'sage',
      font: 'cormorant',
      photo: 'secondary',
      description: "Jurnal bo'linishi, yashil fon, tabiiy elementlar — professional bog' marosimi.",
      traits: ['Botanical', 'Editorial', 'Yashil', 'Professional'],
      threeD: 'none',
    },
  ],
};

/** Modern Editorial designs */
const modernEditorial: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Modern Editorial',
  designs: [
    {
      id: 'modern-editorial-01',
      name: 'Modern Editorial: Oqshom',
      category: 'nikoh',
      layout: 'editorial-split',
      palette: 'indigo',
      font: 'jost',
      photo: 'cover',
      description: "Jurnal muqovasiga o'xshash dizayn, katta tipografika, professional joylashuv — zamonaviy uslub.",
      traits: ['Editorial', 'Tipografika', 'Professional', 'Jamon'],
      threeD: 'book',
    },
    {
      id: 'modern-editorial-02',
      name: 'Modern Editorial: Fotiha',
      category: 'fotiha',
      layout: 'grid-poster',
      palette: 'clay',
      font: 'inter',
      photo: 'secondary',
      description: "Professional joylashuv, raqamlangan panjara, katta sarlavha — zamonaviy marosim.",
      traits: ['Editorial', 'Grid', 'Clay', 'Professional'],
      threeD: 'none',
    },
  ],
};

/** Cinematic Wedding designs (new variants) */
const cinematicWeddingNew: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Cinematic Wedding',
  designs: [
    {
      id: 'cinematic-new-01',
      name: 'Cinematic Wedding: Yulduzli bosma',
      category: 'nikoh',
      layout: 'letterpress',
      palette: 'starryNight',
      font: 'jost',
      photo: 'cover',
      description: "Kino uslobi ochilish, harakatlanuvchi fon, sekin kamera animatsiyalari — sinematik tajmin.",
      traits: ['Cinematic', 'Night-gold', 'Animatsiya', 'Emotiv'],
      threeD: 'envelope',
    },
    {
      id: 'cinematic-new-02',
      name: 'Cinematic Wedding: Vertikal nur',
      category: 'fotiha',
      layout: 'vertical-spine',
      palette: 'plum',
      font: 'cormorant',
      photo: 'cover',
      description: "Surat ustida nafis tipografika, kinoyada hamkorlik -- kinoyega ham mos.",
      traits: ['Cinematic', 'Photo-overlay', 'Plum', 'Tipografika'],
      threeD: 'none',
    },
  ],
};

/** Vintage Romance designs */
const vintageRomance: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Vintage Romance',
  designs: [
    {
      id: 'vintage-romance-01',
      name: 'Vintage Romance: Atlas lenta',
      category: 'nikoh',
      layout: 'ribbon',
      palette: 'plum',
      font: 'cormorant',
      photo: 'cover',
      description: "Vintage qog'oz, klassik ornamentlar, eski fotografiya estetikasi -- qadimiy romance.",
      traits: ['Vintage', 'Letterpress', 'Qogoz', 'Romance'],
      threeD: 'envelope',
    },
    {
      id: 'vintage-romance-02',
      name: "Vintage Romance: Ro'yxat",
      category: 'sunnat',
      layout: 'index-list',
      palette: 'indigo',
      font: 'jost',
      photo: 'cover',
      description: "Vintage chipta uslub -- sodda va samarqand, klassik elementoqsiz.",
      traits: ['Vintage', 'Chipta', 'Qum', 'Sodda'],
      threeD: 'none',
    },
  ],
};

/** Architectural Minimal designs */
const architecturalMinimal: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: 'Architectural Minimal',
  designs: [
    {
      id: 'arch-minimal-01',
      name: 'Architectural Minimal: Oqshom',
      category: 'nikoh',
      layout: 'grid-poster',
      palette: 'slate',
      font: 'cormorant',
      photo: 'cover',
      description: "Arxitektura shakllari, geometrik kompozitsiya va premium tipografika -- mimari minimalizm.",
      traits: ['Architecture', 'Geometric', 'Slate', 'Premium'],
      threeD: 'book',
    },
    {
      id: 'arch-minimal-02',
      name: 'Architectural Minimal: Fotiha',
      category: 'fotiha',
      layout: 'duotone-band',
      palette: 'clay',
      font: 'cormorant',
      photo: 'secondary',
      description: "Geometrik panjara, kichik harflar, bo'shliq -- arxitektura sezari uslubi.",
      traits: ['Architecture', 'Geometric', 'Loy', 'Minimal'],
      threeD: 'none',
    },
  ],
};

// Build all 104 templates from the concept groups above
const allSeeds: TemplateSeed[] = [];

/** Luxury Editorial (4) */
allSeeds.push(
  ...luxuryEditorial.designs.map((d, i) => ({
    id: `lux-editorial-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Royal Classic (3) */
allSeeds.push(
  ...royalClassic.designs.map((d, i) => ({
    id: `royal-classic-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Minimalist (4) */
allSeeds.push(
  ...minimalist.designs.map((d, i) => ({
    id: `minimal-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Botanical Garden (3) */
allSeeds.push(
  ...botanical.designs.map((d, i) => ({
    id: `botanical-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Modern Architecture (3) */
allSeeds.push(
  ...modernArch.designs.map((d, i) => ({
    id: `arch-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Cinematic Wedding (3) */
allSeeds.push(
  ...cinematic.designs.map((d, i) => ({
    id: `cinematic-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Vintage Romance (3) */
allSeeds.push(
  ...vintage.designs.map((d, i) => ({
    id: `vintage-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** European Elegance (3) */
allSeeds.push(
  ...european.designs.map((d, i) => ({
    id: `european-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Floral Illustration (3) */
allSeeds.push(
  ...floral.designs.map((d, i) => ({
    id: `floral-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Black & White (3) */
allSeeds.push(
  ...bnw.designs.map((d, i) => ({
    id: `bnw-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Contemporary Art (3) */
allSeeds.push(
  ...contemporary.designs.map((d, i) => ({
    id: `contemp-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Luxury Gold (3) */
allSeeds.push(
  ...luxuryGold.designs.map((d, i) => ({
    id: `gold-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Mediterranean (3) */
allSeeds.push(
  ...mediterranean.designs.map((d, i) => ({
    id: `med-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Traditional Uzbek (3) */
allSeeds.push(
  ...traditionalUzbek.designs.map((d, i) => ({
    id: `uzbek-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Interactive (3) */
allSeeds.push(
  ...interactive.designs.map((d, i) => ({
    id: `interactive-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);


/** Video Wedding designs - 7 phone-based designs */
const videoWedding: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: "Video Wedding",
  designs: [
    {
      id: "video-wedding-01",
      name: "Swann Garden",
      category: "nikoh",
      layout: "floral-arch",
      palette: "swanGarden",
      font: "cormorant",
      photo: "cover",
      description: "Marosim oziga toliq qo\"yilgan, yilbord, gulli bezaklari bilan nafas maraqlilik, oltin shaffoq va rabbatli halqalar",
      traits: ["Video", "Swann", "Gullar", "Ravoq"],
      threeD: "envelope",
    },
    {
      id: "video-wedding-02",
      name: "Starry Night",
      category: "nikoh",
      layout: "night-gold",
      palette: "starryNight",
      font: "cormorant",
      photo: "cover",
      description: "Qorong\"i fon, yulduzlar va molalanishi chimen oblaklar -- premium kechi atmo sfair",
      traits: ["Video", "Starry", "Night", "Qorong\"r"],
      threeD: "book",
    },
    {
      id: "video-wedding-03",
      name: "Ivory Botanical",
      category: "nikoh",
      layout: "floral-arch",
      palette: "ivoryBotanical",
      font: "cormorant",
      photo: "secondary",
      description: "Fil suvgi fon, watercolor gullar va botaniq yashillar -- tiyn dezayni zhurnallar uslubi",
      traits: ["Video", "Ivory", "Botanical", "Tabiiy"],
      threeD: "none",
    },
    {
      id: "video-wedding-04",
      name: "Blush Envelope",
      category: "fotiha",
      layout: "classic-frame",
      palette: "blushEnvelope",
      font: "cormorant",
      photo: "secondary",
      description: "Peach-pink, shampanski va krem ranglar -- nafas resmi otma uslubi va qulbon elementlar",
      traits: ["Video", "Blush", "Envelope", "Rahmat"],
      threeD: "envelope",
    },
    {
      id: "video-wedding-05",
      name: "Floral Birds",
      category: "nikoh",
      layout: "mosaic-collage",
      palette: "floralBirds",
      font: "cormorant",
      photo: "secondary",
      description: "Oq siyah andlish, zargon gullar va tushilar -- nafas ravoblk va tabiiy tikinalar",
      traits: ["Video", "Floral", "Birds", "Toshqiz"],
      threeD: "none",
    },
    {
      id: "video-wedding-06",
      name: "Pink Oval",
      category: "nikoh",
      layout: "editorial-split",
      palette: "pinkOval",
      font: "cormorant",
      photo: "cover",
      description: "Yoq bolgan oval tarkibi, yumshoq Gul Bezaklari va markazdagi tilli sarlavha",
      traits: ["Video", "Pink", "Oval", "Gullar"],
      threeD: "book",
    },
    {
      id: "video-wedding-07",
      name: "Ivory Arch",
      category: "nikoh",
      layout: "floral-arch",
      palette: "ivoryArch",
      font: "cormorant",
      photo: "cover",
      description: "Sofrang ivory, kuchki mimodiy arcoq va qisman naf\"s ritmlar -- minimumk, maxsus loyiha",
      traits: ["Video", "Ivory", "Arch", "Minimal"],
      threeD: "envelope",
    },
  ],
};

  // Add video wedding designs to allSeeds
  allSeeds.push(
    ...videoWedding.designs.map((d, i) => ({
      id: `video-wedding-${i + 1}`,
      name: d.name,
      category: d.category,
      layout: d.layout,
      palette: d.palette,
      font: d.font,
      photo: d.photo,
      description: d.description,
      traits: d.traits,
      threeD: d.threeD,
    })),
  );

/** Add Floral Luxury designs to allSeeds */
allSeeds.push(
  ...floralLuxury.designs.map((d, i) => ({
    id: `floral-luxury-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Embossed Wedding designs to allSeeds */
allSeeds.push(
  ...embossedWedding.designs.map((d, i) => ({
    id: `embossed-wedding-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Coquette Romance designs to allSeeds */
allSeeds.push(
  ...coquetteRomance.designs.map((d, i) => ({
    id: `coquette-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Botanical Garden new variants to allSeeds */
allSeeds.push(
  ...botanicalGardenNew.designs.map((d, i) => ({
    id: `botanical-new-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Modern Editorial designs to allSeeds */
allSeeds.push(
  ...modernEditorial.designs.map((d, i) => ({
    id: `modern-editorial-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Cinematic Wedding new variants to allSeeds */
allSeeds.push(
  ...cinematicWeddingNew.designs.map((d, i) => ({
    id: `cinematic-new-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Vintage Romance designs to allSeeds */
allSeeds.push(
  ...vintageRomance.designs.map((d, i) => ({
    id: `vintage-romance-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Add Architectural Minimal designs to allSeeds */
allSeeds.push(
  ...architecturalMinimal.designs.map((d, i) => ({
    id: `arch-minimal-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/* Keep existing templates that do not overlap with new designs
 * These are the original templates that maintain backward compatibility
 */
allSeeds.push(
  ...custom.designs.map((d, i) => ({
    id: `custom-${i + 1}`,
    name: d.name,
    category: d.category,
    layout: d.layout,
    palette: d.palette,
    font: d.font,
    photo: d.photo,
    description: d.description,
    traits: d.traits,
    threeD: d.threeD,
  }))
);

/** Keep existing templates that don't overlap with new designs
 * These are the original templates that maintain backward compatibility
 */
const existingTemplates: TemplateSeed[] = [
  // Nikoh originals
  {
    id: 'nikoh-oqshom',
    name: 'Oqshom ziyofati',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'ivory',
    font: 'cormorant',
    photo: 'cover',
    description: "Assimetrik jurnal kompozitsiya: surat va tafsilotlar orasida keng bo'shliq.",
    traits: ['Jurnal', 'Assimetrik', 'Serif'],
    threeD: 'envelope',
  },
  {
    id: 'nikoh-zarafshon',
    name: 'Zarafshon',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'midnight',
    font: 'cormorant',
    photo: 'cover',
    description: "Tungi osmon va oltin chiziqlar — kechki to'y uchun sokin hashamat.",
    traits: ['Tungi', 'Oltin', 'Kitob'],
    threeD: 'book',
  },
  {
    id: 'nikoh-bog',
    name: "Bog' marosimi",
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'sage',
    font: 'cormorant',
    photo: 'secondary',
    description: "Ravoq va gulli bezak — ochiq havoda bo'ladigan marosimlar uchun.",
    traits: ['Gullar', 'Ravoq', 'Ochiq havo'],
    threeD: 'book',
  },
  {
    id: 'nikoh-sokin',
    name: 'Sokin hashamat',
    category: 'nikoh',
    layout: 'minimal-type',
    palette: 'stone',
    font: 'jost',
    photo: 'cover',
    description: "Bezaksiz, faqat harf va bo'shliq. Zamonaviy va xotirjam.",
    traits: ['Minimal', 'Tipografik'],
    threeD: 'none',
  },

  // Fotiha originals
  {
    id: 'fotiha-oqshomi',
    name: 'Fotiha oqshomi',
    category: 'fotiha',
    layout: 'classic-frame',
    palette: 'sand',
    font: 'cormorant',
    photo: 'secondary',
    description: "Ikki ramka va markazlashgan monogramma — an'anaviy fotiha taklifnomasi.",
    traits: ['Klassik', 'Monogramma'],
    threeD: 'envelope',
  },
  {
    id: 'fotiha-nur',
    name: 'Nur',
    category: 'fotiha',
    layout: 'letterpress',
    palette: 'clay',
    font: 'jost',
    photo: 'secondary',
    description: "Tipo bosma uslubi, kichik harflar va ikki ustunli tafsilotlar.",
    traits: ['Bospa', 'Ikki ustun'],
    threeD: 'none',
  },
  {
    id: 'fotiha-dasturxon',
    name: 'Oq dasturxon',
    category: 'fotiha',
    layout: 'grid-poster',
    palette: 'ivory',
    font: 'inter',
    photo: 'secondary',
    description: "Panjara asosidagi tartib — oilaviy fotiha uchun zamonaviy yechim.",
    traits: ['Panjara', 'Toza'],
    threeD: 'none',
  },

  // Qiz uzatish originals
  {
    id: 'qiz-lenta',
    name: 'Lenta',
    category: 'qiz-uzatish',
    layout: 'ribbon',
    palette: 'blush',
    font: 'cormorant',
    photo: 'secondary',
    description: "Diagonalenta va yumshoq rang — yig'i marosimining iliq kayfiyati.",
    traits: ['Lenta', 'Iliq'],
    threeD: 'book',
  },
  {
    id: 'qiz-ona-uy',
    name: 'Ona uy',
    category: 'qiz-uzatish',
    layout: 'program-timeline',
    palette: 'terracotta',
    font: 'cormorant',
    photo: 'cover',
    description: "Vaqt chizig'i bo'ylab marosim bosqichlari — kuzgi iliq ranglar.",
    traits: ['Dastur', 'Chiziq'],
    threeD: 'none',
  },
  {
    id: 'qiz-yigi',
    name: "Yig'i oqshomi",
    category: 'qiz-uzatish',
    layout: 'duotone-band',
    palette: 'plum',
    font: 'jost',
    photo: 'cover',
    description: "Katta rangli polosa va yon tomonga burilgan ismlar.",
    traits: ['Polosa', 'Kontrast'],
    threeD: 'none',
  },

  // Sunnat originals
  {
    id: 'sunnat-kechki',
    name: "Yigitlik kechasi",
    category: 'sunnat',
    layout: 'duotone-band',
    palette: 'indigo',
    font: 'jost',
    photo: 'cover',
    description: "Chuqur indigo va kumush — tantanali kechki sunnat to'yi.",
    traits: ['Tungi', 'Kontrast'],
    threeD: 'envelope',
  },
  {
    id: 'sunnat-yigitlik',
    name: 'Yigitlik',
    category: 'sunnat',
    layout: 'ribbon',
    palette: 'forest',
    font: 'jost',
    photo: 'cover',
    description: "Qat'iy tipografika va chuqur yashil — sokin, erkakcha uslub.",
    traits: ['Minimal', "Qorong'i"],
    threeD: 'none',
  },
  {
    id: 'sunnat-oq',
    name: 'Oq kechki',
    category: 'sunnat',
    layout: 'photo-overlay',
    palette: 'slate',
    font: 'jost',
    photo: 'cover',
    description: "To'liq surat va pastdagi matn bloki — kuchli vizual ta'sir.",
    traits: ['Surat', "To'liq ekran"],
    threeD: 'none',
  },

  // Beshik originals
  {
    id: 'beshik-ravoq',
    name: "Beshik to'yi",
    category: 'beshik',
    layout: 'floral-arch',
    palette: 'clay',
    font: 'cormorant',
    photo: 'secondary',
    description: "Yumshoq ravoq va gullar — chaqaloq bayrami uchun Mehrli kompozitsiya.",
    traits: ['Gullar', 'Ravoq'],
    threeD: 'none',
  },
  {
    id: 'beshik-ilk',
    name: 'Ilk qadam',
    category: 'beshik',
    layout: 'classic-frame',
    palette: 'blush',
    font: 'cormorant',
    photo: 'secondary',
    description: "Ramka va monogramma, och pushti rangda — nozik va samimiy.",
    traits: ['Klassik', 'Yumshoq'],
    threeD: 'envelope',
  },
  {
    id: 'beshik-nurli',
    name: 'Nurli beshik',
    category: 'beshik',
    layout: 'card-qr',
    palette: 'sand',
    font: 'jost',
    photo: 'secondary',
    description: "Qog'oz karta hissi, burchakda QR kod va RSVP bloki.",
    traits: ['Karta', 'QR'],
    threeD: 'none',
  },

  // Tug'ilgan kun originals
  {
    id: 'tugilgan-poster',
    name: "Tug'ilgan kun",
    category: 'tugilgan-kun',
    layout: 'grid-poster',
    palette: 'terracotta',
    font: 'jost',
    photo: 'cover',
    description: "Raqamlangan panjara va katta sarlavha — energiyali bayram plakati.",
    traits: ['Panjara', 'Plakat'],
    threeD: 'envelope',
  },
  {
    id: 'tugilgan-quvnoq',
    name: 'Quvnoq raqamlar',
    category: 'tugilgan-kun',
    layout: 'duotone-band',
    palette: 'sand',
    font: 'jost',
    photo: 'cover',
    description: "Yosh raqami katta polosada — bolalar bayrami uchun yengil uslub.",
    traits: ['Polosa', 'Yosh'],
    threeD: 'none',
  },
  {
    id: 'tugilgan-oltin',
    name: 'Oltin yosh',
    category: 'tugilgan-kun',
    layout: 'photo-overlay',
    palette: 'plum',
    font: 'inter',
    photo: 'cover',
    description: "Surat ustida nozik tipografika — kattalar uchun nafis bayram.",
    traits: ['Surat', 'Nafis'],
    threeD: 'none',
  },
  {
    id: 'tugilgan-bayram',
    name: 'Bolalar bayrami',
    category: 'tugilgan-kun',
    layout: 'card-qr',
    palette: 'slate',
    font: 'jost',
    photo: 'secondary',
    description: "Karta formatidagi taklifnoma, ota-onalar uchun QR va RSVP.",
    traits: ['Karta', 'QR'],
    threeD: 'none',
  },

  // Yubiley originals
  {
    id: 'yubiley-60',
    name: 'Yubiley 60',
    category: 'yubiley',
    layout: 'night-gold',
    palette: 'forest',
    font: 'cormorant',
    photo: 'cover',
    description: "Chuqur yashil va oltin — katta yubileylar uchun tantanali kitob.",
    traits: ['Tungi', 'Oltin', 'Kitob'],
    threeD: 'book',
  },
  {
    id: 'yubiley-vaqt',
    name: 'Vaqt xazinasi',
    category: 'yubiley',
    layout: 'program-timeline',
    palette: 'sand',
    font: 'cormorant',
    photo: 'secondary',
    description: "Yillar va lahzalar chizig'i — yubileyning eng muhim daqiqalari.",
    traits: ['Dastur', 'Yillar'],
    threeD: 'none',
  },
  {
    id: 'yubiley-hashamat',
    name: 'Hashamatli yubiley',
    category: 'yubiley',
    layout: 'letterpress',
    palette: 'stone',
    font: 'cormorant',
    photo: 'secondary',
    description: "Nozik chiziqlar va kichik bosh harflar — vazmin hashamat.",
    traits: ['Bospa', 'Vazmin'],
    threeD: 'envelope',
  },

  // Bitiruv originals
  {
    id: 'bitiruv-kecha',
    name: 'Bitiruv kechasi',
    category: 'bitiruv',
    layout: 'photo-overlay',
    palette: 'indigo',
    font: 'jost',
    photo: 'cover',
    description: "Tungi indigo va kumush — bitiruv kechasining tantanasi.",
    traits: ['Tungi', 'Surat'],
    threeD: 'envelope',
  },
  {
    id: 'bitiruv-yol',
    name: 'Yangi yo\'l',
    category: 'bitiruv',
    layout: 'editorial-split',
    palette: 'stone',
    font: 'inter',
    photo: 'cover',
    description: "Katta harflar, aniq panjara — kelajakka qaratilgan minimal uslub.",
    traits: ['Minimal', 'Toza'],
    threeD: 'none',
  },
  {
    id: 'bitiruv-universitet',
    name: 'Universitet',
    category: 'bitiruv',
    layout: 'index-list',
    palette: 'stone',
    font: 'inter',
    photo: 'secondary',
    description: "Akademik panjara va raqamlar — rasmiy bitiruv marosimi uchun.",
    traits: ['Panjara', 'Rasmiy'],
    threeD: 'none',
  },

  // Nahor oshi originals
  {
    id: 'nahor-oshi',
    name: 'Nahor oshi',
    category: 'nahor-oshi',
    layout: 'letterpress',
    palette: 'sand',
    font: 'cormorant',
    photo: 'secondary',
    description: "Tonggi dasturxon uchun nazokatli, kamtarona taklifnoma.",
    traits: ['Bospa', 'Tong'],
    threeD: 'none',
  },
  {
    id: 'nahor-ertalab',
    name: 'Ertalabki dasturxon',
    category: 'nahor-oshi',
    layout: 'classic-frame',
    palette: 'clay',
    font: 'cormorant',
    photo: 'secondary',
    description: "Ochiq ranglar va klassik ramka — oilaviy ertalabki osh.",
    traits: ['Klassik', 'Ochiq'],
    threeD: 'envelope',
  },
  {
    id: 'nahor-dastur',
    name: 'Osh dasturxoni',
    category: 'nahor-oshi',
    layout: 'program-timeline',
    palette: 'terracotta',
    font: 'jost',
    photo: 'secondary',
    description: "Dastur chizig'i bilan — nahor va uning tartibi aniq ko'rinadi.",
    traits: ['Dastur', 'Aniq'],
    threeD: 'none',
  },

  // Korporativ originals
  {
    id: 'korp-kecha',
    name: 'Korporativ kecha',
    category: 'korporativ',
    layout: 'duotone-band',
    palette: 'slate',
    font: 'inter',
    photo: 'cover',
    description: "Qat'iy korporativ uslub, katta polosa va aniq tafsilotlar.",
    traits: ['Korporativ', "Qat'iy"],
    threeD: 'none',
  },
  {
    id: 'korp-yillik',
    name: 'Yillik uchrashuv',
    category: 'korporativ',
    layout: 'grid-poster',
    palette: 'indigo',
    font: 'jost',
    photo: 'cover',
    description: "Yillik hisobot va taklifnoma bir sahifada — raqamlar bilan.",
    traits: ['Panjara', 'Raqamlar'],
    threeD: 'none',
  },
  {
    id: 'korp-ofis',
    name: 'Yangi ofis',
    category: 'korporativ',
    layout: 'letterpress',
    palette: 'ivory',
    font: 'inter',
    photo: 'secondary',
    description: "Ochilish va davra suhbati uchun vazmin, biznes uslubidagi taklifnoma.",
    traits: ['Bospa', 'Biznes'],
    threeD: 'none',
  },
  {
    id: 'korp-mukofot',
    name: 'Mukofot kechasi',
    category: 'korporativ',
    layout: 'night-gold',
    palette: 'indigo',
    font: 'cormorant',
    photo: 'cover',
    description: "Mukofot topshirish kechasi uchun tantanali qorong'i kompozitsiya.",
    traits: ['Tungi', 'Tantana', 'Kitob'],
    threeD: 'book',
  },

  // Boshqa originals
  {
    id: 'boshqa-taklifnoma',
    name: 'Taklifnoma',
    category: 'boshqa',
    layout: 'classic-frame',
    palette: 'ivory',
    font: 'cormorant',
    photo: 'secondary',
    description: "Universal klassik taklifnoma — har qanday marosim uchun asos.",
    traits: ['Klassik', 'Universal'],
    threeD: 'envelope',
  },
  {
    id: 'boshqa-bayram',
    name: 'Bayram',
    category: 'boshqa',
    layout: 'ribbon',
    palette: 'clay',
    font: 'jost',
    photo: 'cover',
    description: "Lenta motivasi va iliq ranglar — oilaviy bayramlar uchun.",
    traits: ['Lenta', 'Iliq'],
    threeD: 'none',
  },
  {
    id: 'boshqa-maxsus',
    name: 'Maxsus kun',
    category: 'boshqa',
    layout: 'card-qr',
    palette: 'ivory',
    font: 'jost',
    photo: 'secondary',
    description: "Karta formatida, QR bilan — mehmonlar uchun qulay taklifnoma.",
    traits: ['Karta', 'QR'],
    threeD: 'none',
  },

  // Mosaic collage originals
  {
    id: 'mosaic-oqshom',
    name: 'Kollaj: oqshom',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'ivory',
    font: 'cormorant',
    photo: 'cover',
    description: "Uch suratli kollaj, ismlar ramka ichida — iliq va shaxsiy.",
    traits: ['Kollaj', 'Surat'],
    threeD: 'none',
  },
  {
    id: 'mosaic-tonggi',
    name: 'Kollaj: tonggi',
    category: 'fotiha',
    layout: 'mosaic-collage',
    palette: 'blush',
    font: 'cormorant',
    photo: 'portrait',
    description: "Yumshoq pushti kollaj —unashtiruvning birinchi suratlari.",
    traits: ['Kollaj', 'Yumshoq'],
    threeD: 'none',
  },
  {
    id: 'mosaic-ona-uy',
    name: 'Kollaj: ona uy',
    category: 'qiz-uzatish',
    layout: 'mosaic-collage',
    palette: 'sand',
    font: 'cormorant',
    photo: 'secondary',
    description: "Ona uy xotiralari mozaikasi, sokin qum ranglarda.",
    traits: ['Kollaj', 'Iliq'],
    threeD: 'none',
  },
  {
    id: 'mosaic-bahodir',
    name: 'Kollaj: bahodir',
    category: 'sunnat',
    layout: 'mosaic-collage',
    palette: 'sage',
    font: 'jost',
    photo: 'cover',
    description: "O'g'il bolaning kuni uchun yashil mozaika va qat'iy sans.",
    traits: ['Kollaj', 'Zamonaviy'],
    threeD: 'none',
  },
  {
    id: 'mosaic-ilk-kun',
    name: 'Kollaj: ilk kun',
    category: 'beshik',
    layout: 'mosaic-collage',
    palette: 'blush',
    font: 'inter',
    photo: 'secondary',
    description: "Beshik to'yi uchun mayin kollaj va yorqin harflar.",
    traits: ['Kollaj', 'Mayin'],
    threeD: 'none',
  },
  {
    id: 'mosaic-quvonch',
    name: 'Kollaj: quvonch',
    category: 'tugilgan-kun',
    layout: 'mosaic-collage',
    palette: 'clay',
    font: 'jost',
    photo: 'cover',
    description: "Tug'ilgan kun suratlari bir varaqda — issiq terrakota.",
    traits: ['Kollaj', 'Bayram'],
    threeD: 'none',
  },
  {
    id: 'mosaic-yillar',
    name: 'Kollaj: yillar',
    category: 'yubiley',
    layout: 'mosaic-collage',
    palette: 'stone',
    font: 'cormorant',
    photo: 'secondary',
    description: "Yillar davomida to'plangan lahzalar — toshrang, vazmin kollaj.",
    traits: ['Kollaj', 'Yillar'],
    threeD: 'none',
  },
  {
    id: 'mosaic-yoshlik',
    name: 'Kollaj: yoshlik',
    category: 'bitiruv',
    layout: 'mosaic-collage',
    palette: 'indigo',
    font: 'inter',
    photo: 'cover',
    description: "Guruh suratlari va indigo fon — bitiruv kechasining ritmi.",
    traits: ['Kollaj', 'Yoshlik'],
    threeD: 'none',
  },
  {
    id: 'mosaic-tong',
    name: 'Kollaj: tong',
    category: 'nahor-oshi',
    layout: 'ribbon',
    palette: 'sand',
    font: 'jost',
    photo: 'secondary',
    description: "Tonggi dasturxon uchun yorug' va sodda kollaj.",
    traits: ['Kollaj', 'Tong'],
    threeD: 'none',
  },
];

/**
 * Phase 5: the seven film families. Each signature phone film gets extra
 * compositions that keep its palette and opening, so a family grows without a
 * recolour of the same layout.
 */
allSeeds.push(...FAMILY_SEEDS.map((seed) => ({ ...seed })));

/**
 * Vintage Television — the interactive story template. It is a composition of
 * its own (sepia room, old set, four questions), added once and never
 * duplicated by a colour variant.
 */
allSeeds.push({
  id: VINTAGE_TV_TEMPLATE_ID,
  name: 'Vintage Television: Sepia hikoya',
  category: 'nikoh',
  layout: 'classic-frame',
  palette: 'vintageSepia',
  font: 'cormorant',
  photo: 'cover',
  description:
    "Sepia xona, eski televizor va to‘rt savol: mehmon javob bergach, taklifnoma ekranda jonlanadi.",
  traits: ['Interaktiv', 'Vintage', 'Televizor', 'Savol-javob'],
  threeD: 'none',
  style: 'vintage',
  featured: true,
});

/**
 * Dark Romance — the premium dark wedding collection. Eight named styles,
 * each with a hand-built composition (`components/invitation/darkRomance.tsx`)
 * and its own deep palette: burgundy, midnight navy-green, onyx black, forest
 * green, velvet plum, royal emerald, charcoal gothic and starry navy.
 */
const darkRomanceSeeds: TemplateSeed[] = [
  {
    id: 'dark-romance-burgundy',
    name: 'Burgundy Romance',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'burgundyRomance',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Chuqur bordo fonda ravoqli portret, diagonal ochilgan bordo atirgullar va o'ng ustundagi jurnal tafsilotlari.",
    traits: ['Dark Romance', 'Burgundy', 'Rose', 'Editorial'],
    threeD: 'envelope',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-midnight-garden',
    name: 'Midnight Garden',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'midnightGarden',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Tungi bog' panjarasi va oq gullar bilan o'ralgan baland ravoq oynasi, markazda oy nuridagi serif ismlar.",
    traits: ['Dark Romance', 'Garden', 'Blossom', 'Arch'],
    threeD: 'book',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-black-tie',
    name: 'Black Tie Wedding',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'blackTie',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qora galstuk uslubi: keng harfli serif katta harflar, monoxrom surat polosasi va bitta oq orkide brosh.",
    traits: ['Dark Romance', 'Black Tie', 'Orchid', 'Formal'],
    threeD: 'none',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-dark-botanical',
    name: 'Dark Botanical',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'darkBotanical',
    font: 'cormorant',
    photo: 'cover',
    description:
      "O'ymaq usulidagi paporotnik va barglar, dumaloq portret va gerbariy lavhasi kabi joylashgan botanika varag'i.",
    traits: ['Dark Romance', 'Botanical', 'Fern', 'Specimen'],
    threeD: 'none',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-velvet-romance',
    name: 'Velvet Romance',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'velvetRomance',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Baxmal parda va popuklar, ikki oval portret va pushti pion gullari bilan romantik baxmal kompozitsiya.",
    traits: ['Dark Romance', 'Velvet', 'Peony', 'Romantic'],
    threeD: 'envelope',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-royal-emerald',
    name: 'Royal Emerald',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'royalEmerald',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Zumrad yon panelda tilla harflar, toj va lavr gulchambari bilan qirolona ikki ustunli kompozitsiya.",
    traits: ['Dark Romance', 'Emerald', 'Crown', 'Royal'],
    threeD: 'book',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-gothic-editorial',
    name: 'Gothic Editorial',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'gothicEditorial',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Ulkan vertikal sarlavha, yuqori kontrastli surat, tikanli novdalar va katta sana raqami bilan gotik jurnal sahifasi.",
    traits: ['Dark Romance', 'Gothic', 'Editorial', 'Thorn'],
    threeD: 'none',
    style: 'dark-romance',
    featured: true,
  },
  {
    id: 'dark-romance-midnight-celestial',
    name: 'Midnight Celestial',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'midnightCelestial',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Tungi osmon xaritasi: tilla orbitalar ichida dumaloq oy portreti, yulduz turkumlari va serif ismlar.",
    traits: ['Dark Romance', 'Celestial', 'Stars', 'Moon'],
    threeD: 'envelope',
    style: 'dark-romance',
    featured: true,
  },
];

// Combine all seeds: concept groups + existing templates that don't overlap
// First add concept group seeds, then add existing templates that have unique combos
const finalSeeds: TemplateSeed[] = [...allSeeds];

// The seven first film templates are the curated picks of the catalogue.
for (const seed of finalSeeds) {
  if (/^video-wedding-\d+$/.test(seed.id)) seed.featured = true;
}

/**
 * Identity guard: two templates may not share the same composition, palette
 * and typography. Older seed groups drifted into such pairs; the later one is
 * moved to the next free typeface instead of being shown as a twin.
 */
/** Uzbek traditional group: the "modern cultural" design movement. */
for (const seed of finalSeeds) {
  if (seed.name.startsWith('Traditional Uzbek')) seed.style = 'cultural';
}

const identity = (seed: TemplateSeed) =>
  `${seed.layout}|${seed.palette}|${seed.font}|${seed.photo}`;
const seenIdentity = new Set<string>();
for (const seed of finalSeeds) {
  let key = identity(seed);
  if (seenIdentity.has(key)) {
    const alternative = (['cormorant', 'jost', 'inter'] as DisplayFontId[]).find(
      (font) => !seenIdentity.has(`${seed.layout}|${seed.palette}|${font}|${seed.photo}`),
    );
    if (alternative) seed.font = alternative;
  }
  if (seenIdentity.has(identity(seed))) {
    const photos: TemplateSeed['photo'][] = ['cover', 'portrait', 'secondary'];
    const alternative = photos.find(
      (photo) => !seenIdentity.has(`${seed.layout}|${seed.palette}|${seed.font}|${photo}`),
    );
    if (alternative) seed.photo = alternative;
  }
  key = identity(seed);
  seenIdentity.add(key);
}

// Add existing templates, checking for uniqueness
const usedCombos = new Set<string>();
finalSeeds.forEach((s) => {
  usedCombos.add(`${s.layout}|${s.palette}|${s.font}|${s.photo}`);
});

existingTemplates.forEach((t) => {
  const combo = `${t.layout}|${t.palette}|${t.font}|${t.photo}`;
  if (!usedCombos.has(combo)) {
    finalSeeds.push(t);
  }
});



// New collections are appended last so existing templates keep their recipes.
finalSeeds.push(...darkRomanceSeeds);

/**
 * Hand-painted Artistic — illustration-led wedding templates. Each has a
 * painted composition of its own (`components/invitation/handPainted.tsx`)
 * and a light paper palette: watercolour cream, parchment, herbarium ivory,
 * sketchbook blush, Mediterranean blue, graphite, aged canvas and drafting paper.
 */
const handPaintedSeeds: TemplateSeed[] = [
  {
    id: 'hand-painted-watercolor-garden',
    name: 'Watercolor Garden',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'watercolorGarden',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Akvarel yuvilgan gullar, barglar va notekis qirrali surat: mayin bog' kompozitsiyasi.",
    traits: ['Hand-painted', 'Watercolor', 'Garden', 'Soft'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-illustrated-venue',
    name: 'Illustrated Wedding Venue',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'illustratedVenue',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qo'lda chizilgan villa va bog' chodiri, ustida ochiq xat uslubidagi surat va tafsilotlar.",
    traits: ['Hand-painted', 'Venue', 'Ink & wash', 'Postcard'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-botanical-art',
    name: 'Botanical Art',
    category: 'nikoh',
    layout: 'index-list',
    palette: 'botanicalArt',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Gerbariy varag'i: yorliqli botanik tadqiqot, oval portret va bo'yoqli poya kompozitsiyasi.",
    traits: ['Hand-painted', 'Botanical', 'Plate', 'Study'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-couple-story',
    name: 'Hand-drawn Couple Story',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'coupleStory',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Chizma juftlik, lenta bilan yopishtirilgan suratlar va qo'lyozma izohlar — hikoya daftari.",
    traits: ['Hand-painted', 'Story', 'Sketch', 'Scrapbook'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-mediterranean',
    name: 'Mediterranean Wedding',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'mediterraneanTile',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Ko'k kafel hoshiyasi, oq ravoq, limon va zaytun shoxlari — quyoshli O'rta dengiz uslubi.",
    traits: ['Hand-painted', 'Mediterranean', 'Lemon', 'Tile'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-floral-sketch',
    name: 'Floral Sketch',
    category: 'nikoh',
    layout: 'ticket-stub',
    palette: 'floralSketch',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Grafit qalam bilan chizilgan gullar ismlarni o'rab turadi, och rangli yuvishlar bilan.",
    traits: ['Hand-painted', 'Sketch', 'Graphite', 'Floral'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-vintage-painting',
    name: 'Vintage Painting',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'vintagePainting',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Muzey ramkasidagi moybo'yoq manzara va natyurmort, eskirgan kanva qog'ozi va klassik serif.",
    traits: ['Hand-painted', 'Oil painting', 'Antique', 'Gilded'],
    threeD: 'envelope',
    style: 'hand-painted',
    featured: true,
  },
  {
    id: 'hand-painted-architectural',
    name: 'Architectural Illustration',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'architecturalWash',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Izohli fasad chizmasi, ko'k yuvishlar, chizma panjarasi va assimetrik surat bloki.",
    traits: ['Hand-painted', 'Architecture', 'Ink & wash', 'Drafting'],
    threeD: 'none',
    style: 'hand-painted',
    featured: true,
  },
];

finalSeeds.push(...handPaintedSeeds);

/**
 * Unusual Shapes & Editorial — eight art-directed wedding templates that
 * break the rectangular card. Each has its own hand-built composition
 * (`components/invitation/unusualShapes.tsx`) and a palette of its own.
 */
const unusualShapeSeeds: TemplateSeed[] = [
  {
    id: 'shapes-scalloped',
    name: 'Scalloped Invitation',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'scallopRose',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Pushti qog'ozda die-cut taroqli qirrali kartochka: serif ismlar, gul naqshli chiziqlar va yumaloq burchakli surat.",
    traits: ['Shapes', 'Scalloped', 'Die-cut', 'Romantic'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-modern-arch',
    name: 'Modern Arch',
    category: 'nikoh',
    layout: 'ribbon',
    palette: 'modernArchSage',
    font: 'jost',
    photo: 'cover',
    description:
      "Baland ravoq paneli, ravoq shaklidagi surat oynasi, siljigan ingichka hoshiyalar va terrakota urg'u.",
    traits: ['Shapes', 'Arch', 'Modern', 'Minimal'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-organic-wave',
    name: 'Organic Wave',
    category: 'nikoh',
    layout: 'duotone-band',
    palette: 'waveTerracotta',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qum rang qog'ozda erkin to'lqin varaq, organik shakldagi surat va terrakota hamda zaytun to'lqinlari.",
    traits: ['Shapes', 'Wave', 'Organic', 'Editorial'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-circular',
    name: 'Circular Invitation',
    category: 'nikoh',
    layout: 'card-qr',
    palette: 'circleNavy',
    font: 'cormorant',
    photo: 'cover',
    description:
      "To'q ko'k fonda oltin halqali krem disk, dumaloq portret medalioni va markazlashgan tafsilotlar.",
    traits: ['Shapes', 'Circular', 'Disc', 'Gold ring'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-layered-window',
    name: 'Layered Window',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'windowPlum',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qavatma-qavat qog'ozdan kesilgan ravoq oynalar, ular orasida ravoq surat va krem asosda tafsilotlar.",
    traits: ['Shapes', 'Window', 'Paper-cut', 'Layered'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-asymmetric-editorial',
    name: 'Asymmetric Editorial',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'editorialInkPaper',
    font: 'jost',
    photo: 'cover',
    description:
      "Jurnal sahifasi kabi assimetrik to'r: ulkan serif ismlar, tor matn ustuni, yon yozuv va katta sana raqamlari.",
    traits: ['Shapes', 'Editorial', 'Asymmetric', 'Magazine'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-magazine-cover',
    name: 'Magazine Cover',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'coverIvory',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Butun sahifani qoplaydigan muqova surati, bosh sahifada ismlar, sana va joy uchun yorliqlar hamda shtrix-kodli pastki chiziq.",
    traits: ['Shapes', 'Magazine', 'Cover', 'Photo'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
  {
    id: 'shapes-folded-paper',
    name: 'Folded Paper',
    category: 'nikoh',
    layout: 'program-timeline',
    palette: 'foldedRust',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Uch qismli buklangan varaq: buklanish soyalari, buklangan burchak, o'rta qismda to'liq surat va qog'oz muhr.",
    traits: ['Shapes', 'Folded', 'Brochure', 'Paper'],
    threeD: 'none',
    style: 'shapes-editorial',
    featured: true,
  },
];

finalSeeds.push(...unusualShapeSeeds);

/**
 * Uzbek Heritage — Modern Luxury. Eight templates inspired by Uzbek and
 * Central Asian art: suzani, Bukhara gold islimi, Samarkand tilework, oriental
 * gul branches, cross-stitch embroidery, minimal girih, heirloom book and the
 * Silk Road. Own palettes, own compositions in `heritage.tsx`.
 */
const heritageSeeds: TemplateSeed[] = [
  {
    id: 'heritage-modern-suzani',
    name: 'Modern Suzani',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'suzaniRuby',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Suzani gul medalloni dumaloq portretni o‘rab turadi, tepa va pastda kashta gullaridan ingichka hoshiya.",
    traits: ['Uzbek heritage', 'Suzani', 'Medallion', 'Embroidery'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-royal-bukhara',
    name: 'Royal Bukhara',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'bukharaRoyal',
    font: 'cormorant',
    photo: 'cover',
    description:
      "To‘q ko‘k ipak fonda oltin islimi hoshiyalar, ravoq shaklidagi portret va klassik serif ismlar.",
    traits: ['Uzbek heritage', 'Bukhara', 'Gold islimi', 'Royal'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-samarkand-architecture',
    name: 'Samarkand Architecture',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'samarkandTile',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Registon uslubidagi peshtoq ravoqi, lojuvard va feruza koshin naqshlari, zamonaviy jurnal tipografiyasi.",
    traits: ['Uzbek heritage', 'Samarkand', 'Tilework', 'Peshtoq'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-oriental-floral',
    name: 'Oriental Floral',
    category: 'fotiha',
    layout: 'floral-arch',
    palette: 'orientalFloral',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qo‘lda chizilgan gul va anor shoxlari oval portretni o‘rab oladi: mayin pushti va atirgul ohanglari.",
    traits: ['Uzbek heritage', 'Floral', 'Pomegranate', 'Fotiha'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-traditional-embroidery',
    name: 'Traditional Embroidery',
    category: 'qiz-uzatish',
    layout: 'letterpress',
    palette: 'embroideryCotton',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Paxta mato ustida qizil va qora xoch kashta hoshiyalari, rombli naqshlar va tikilgan surat ramkasi.",
    traits: ['Uzbek heritage', 'Embroidery', 'Cross-stitch', 'Textile'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-minimal-ornament',
    name: 'Minimal National Ornament',
    category: 'sunnat',
    layout: 'vertical-spine',
    palette: 'minimalGirih',
    font: 'jost',
    photo: 'cover',
    description:
      "Ingichka girih yulduz chizig‘i va bitta katta sakkiz qirrali yulduz: keng bo‘shliq va sokin teal urg‘u.",
    traits: ['Uzbek heritage', 'Girih', 'Minimal', 'Line art'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-wedding-book',
    name: 'Heritage Wedding Book',
    category: 'nikoh',
    layout: 'index-list',
    palette: 'heritageLeather',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Ochiq charm muqovali kitob: oltin medalyon, ipak xatcho‘p, chap sahifada portret va o‘ngda maktub.",
    traits: ['Uzbek heritage', 'Book', 'Heirloom', 'Gold'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
  {
    id: 'heritage-contemporary-silk-road',
    name: 'Contemporary Silk Road',
    category: 'yubiley',
    layout: 'ticket-stub',
    palette: 'silkRoadSand',
    font: 'jost',
    photo: 'cover',
    description:
      "Oqib turgan lojuvard, terrakota va oltin ipak lentalari, ravoq portreti va zamonaviy sans yorliqlari.",
    traits: ['Uzbek heritage', 'Silk Road', 'Ribbons', 'Contemporary'],
    threeD: 'none',
    style: 'uzbek-heritage',
    featured: true,
  },
];

finalSeeds.push(...heritageSeeds);

/**
 * Royal Palace — Ultra Luxury. Eight royal wedding experiences with their own
 * hand-built compositions (`components/invitation/royal.tsx`), ornate frames,
 * embossed paper and serif typography.
 */
const royalSeeds: TemplateSeed[] = [
  {
    id: 'royal-ivory-palace',
    name: 'Royal Ivory Palace',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'ivoryPalace',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Fil suyagi relef qog‘ozda qirollik farmoni: toj, dafna gulchambari ichida oval portret va akantus hoshiyasi.",
    traits: ['Royal Palace', 'Ivory', 'Laurel wreath', 'Gold frame'],
    threeD: 'envelope',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-burgundy-hall',
    name: 'Burgundy Royal Hall',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'burgundyHall',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Bordo zal uslubidagi triptix: yirik tahririy ismlar, oltin chiziqlar orasida ravoq portret va sana hamda joy ustunlari.",
    traits: ['Royal Palace', 'Burgundy', 'Triptych', 'Editorial'],
    threeD: 'book',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-emerald-garden',
    name: 'Emerald Royal Garden',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'emeraldGarden',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Zumrad fonda oltin pergola, chirmashib turgan barglar, gulchambar va ravoq shaklidagi portret.",
    traits: ['Royal Palace', 'Emerald', 'Garden', 'Pergola'],
    threeD: 'none',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-golden-heritage',
    name: 'Golden Heritage',
    category: 'nikoh',
    layout: 'program-timeline',
    palette: 'goldenHeritage',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Oltin guilloche hoshiya, lenta banner, oltin ramkali portret va mum muhrli qirollik guvohnomasi.",
    traits: ['Royal Palace', 'Golden', 'Certificate', 'Wax seal'],
    threeD: 'envelope',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-versailles-romance',
    name: 'Versailles Romance',
    category: 'nikoh',
    layout: 'ribbon',
    palette: 'versaillesRomance',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Ikki relef boiserie paneli: chapda lenta bankli oval portret, o‘ngda maktub va tafsilotlar.",
    traits: ['Royal Palace', 'Versailles', 'Boiserie', 'Ribbon bow'],
    threeD: 'none',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-blue-ceremony',
    name: 'Royal Blue Ceremony',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'royalBlueCeremony',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qirollik ko‘k fonda oltin ismlar va marosim uchun fil suyagi karta: akantus burchaklar, portret va uch ustunli qator.",
    traits: ['Royal Palace', 'Royal blue', 'Ceremony', 'Ivory card'],
    threeD: 'none',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-imperial-floral',
    name: 'Imperial Floral',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'imperialPlum',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Olxo‘ri fonda piyon gulchambarlari: chapda maktub, o‘ngda ravoq portret, pastda gulli yoy.",
    traits: ['Royal Palace', 'Imperial', 'Peony garland', 'Asymmetric'],
    threeD: 'book',
    style: 'royal-palace',
    featured: true,
  },
  {
    id: 'royal-palace-architecture',
    name: 'Palace Architecture',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'palaceStone',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Klassik saroy fasadining me’moriy chizmasi: markaziy ravoq ichida portret, ustunlar, fronton va o‘lchov chiziqlari.",
    traits: ['Royal Palace', 'Architecture', 'Elevation', 'Plate'],
    threeD: 'none',
    style: 'royal-palace',
    featured: true,
  },
];

finalSeeds.push(...royalSeeds);

/**
 * Immersive Storytelling — six presentation styles that turn the invitation
 * into a full-screen visual story. Each keeps the standard printable canvas
 * (so the editor stays fully editable) while the published page reads as an
 * immersive, scroll-driven narrative.
 */
const storytellingSeeds: TemplateSeed[] = [
  {
    id: 'story-our-love-story',
    name: 'Our Love Story',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'watercolorGarden',
    font: 'cormorant',
    photo: 'cover',
    description:
      "To'liq ekranli sevgi hikoyasi: katta surat, scroll-ochilishlar va editorial tipografiya.",
    traits: ['Storytelling', 'Immersive', 'Full-screen', 'Love story'],
    threeD: 'envelope',
    style: 'storytelling',
    featured: true,
  },
  {
    id: 'story-a-journey-together',
    name: 'A Journey Together',
    category: 'nikoh',
    layout: 'program-timeline',
    palette: 'terracotta',
    font: 'jost',
    photo: 'secondary',
    description:
      "Birgalikdagi sayohat: vaqt chizig'i, manzil va xotiralar bir oqimda.",
    traits: ['Storytelling', 'Journey', 'Timeline', 'Travel'],
    threeD: 'book',
    style: 'storytelling',
    featured: true,
  },
  {
    id: 'story-the-wedding-film',
    name: 'The Wedding Film',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'midnight',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Kino kadr kabi: qorong'i fon, oltin yozuv va kinematik ochilish.",
    traits: ['Storytelling', 'Cinematic', 'Film', 'Night gold'],
    threeD: 'envelope',
    style: 'storytelling',
    featured: true,
  },
  {
    id: 'story-memories-gallery',
    name: 'Memories Gallery',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'blush',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Xotiralar galereyasi: assimetrik suratlar mozaikasi va nafis serif.",
    traits: ['Storytelling', 'Gallery', 'Mosaic', 'Memories'],
    threeD: 'none',
    style: 'storytelling',
    featured: true,
  },
  {
    id: 'story-the-garden-story',
    name: 'The Garden Story',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'sage',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Bog' hikoyasi: gullar, ravoq va tabiiy yashil ohanglar.",
    traits: ['Storytelling', 'Garden', 'Floral', 'Nature'],
    threeD: 'none',
    style: 'storytelling',
    featured: true,
  },
  {
    id: 'story-editorial-love-story',
    name: 'Editorial Love Story',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'indigo',
    font: 'jost',
    photo: 'cover',
    description:
      "Jurnal uslubidagi sevgi hikoyasi: assimetrik ustunlar va katta bo'shliq.",
    traits: ['Storytelling', 'Editorial', 'Magazine', 'Modern'],
    threeD: 'book',
    style: 'storytelling',
    featured: true,
  },
];

finalSeeds.push(...storytellingSeeds);

/**
 * Typography First — Premium Editorial. Eight templates where typography is
 * the main visual element: oversized serif names, careful letter spacing,
 * strong whitespace and sophisticated alignment. No unnecessary decoration.
 */
const typographyFirstSeeds: TemplateSeed[] = [
  {
    id: 'typo-oversized-serif',
    name: 'Oversized Serif',
    category: 'nikoh',
    layout: 'minimal-type',
    palette: 'ivory',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Katta serif ismlar va nozik harf oraliqlari — tipografiya asosiy vizual element.",
    traits: ['Typography', 'Oversized serif', 'Minimal', 'Editorial'],
    threeD: 'none',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-minimal-black-white',
    name: 'Minimal Black & White',
    category: 'nikoh',
    layout: 'index-list',
    palette: 'stone',
    font: 'jost',
    photo: 'secondary',
    description:
      "Qora va oq, faqat harf va chiziqlar — minimal tipografik kompozitsiya.",
    traits: ['Typography', 'Black & white', 'Minimal', 'Grid'],
    threeD: 'none',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-editorial-magazine',
    name: 'Editorial Magazine',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'editorialInkPaper',
    font: 'jost',
    photo: 'cover',
    description:
      "Jurnal sahifasi kabi: assimetrik ustunlar va katta editorial tipografiya.",
    traits: ['Typography', 'Editorial', 'Magazine', 'Asymmetric'],
    threeD: 'book',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-modern-swiss',
    name: 'Modern Swiss Typography',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'slate',
    font: 'inter',
    photo: 'secondary',
    description:
      "Shveytsariya plakati: raqamlangan panjara, katta sarlavha va aniq tekislash.",
    traits: ['Typography', 'Swiss', 'Grid', 'Modern'],
    threeD: 'none',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-classic-monogram',
    name: 'Classic Monogram',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'sand',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Klassik monogramma va markazlashgan serif tipografiya — an'anaviy nafislik.",
    traits: ['Typography', 'Monogram', 'Classic', 'Serif'],
    threeD: 'envelope',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-asymmetric-typography',
    name: 'Asymmetric Typography',
    category: 'nikoh',
    layout: 'duotone-band',
    palette: 'indigo',
    font: 'jost',
    photo: 'cover',
    description:
      "Assimetrik joylashuv, yon tomonga burilgan ismlar va kuchli kontrast.",
    traits: ['Typography', 'Asymmetric', 'Duotone', 'Modern'],
    threeD: 'none',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-luxury-date-composition',
    name: 'Luxury Date Composition',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'midnight',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Katta sana va vertikal sarlavha — hashamatli tipografik kompozitsiya.",
    traits: ['Typography', 'Date', 'Luxury', 'Vertical'],
    threeD: 'envelope',
    style: 'typography-first',
    featured: true,
  },
  {
    id: 'typo-contemporary-minimalism',
    name: 'Contemporary Minimalism',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'stone',
    font: 'inter',
    photo: 'secondary',
    description:
      "Nozik chiziqlar va kichik bosh harflar — zamonaviy minimal tipografiya.",
    traits: ['Typography', 'Minimalism', 'Letterpress', 'Contemporary'],
    threeD: 'none',
    style: 'typography-first',
    featured: true,
  },
];

finalSeeds.push(...typographyFirstSeeds);

/**
 * Four Seasons — Premium Invitation Collection. Twelve templates inspired by
 * spring, summer, autumn and winter, each with its own composition,
 * season-specific decoration and individual opening experience.
 */
const fourSeasonsSeeds: TemplateSeed[] = [
  // Spring
  {
    id: 'season-blossom-garden',
    name: 'Blossom Garden',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'watercolorGarden',
    font: 'cormorant',
    photo: 'cover',
    description: "Bahor guli: yumshoq akvarel gullar va ravoq kompozitsiyasi.",
    traits: ['Seasons', 'Spring', 'Blossom', 'Garden'],
    threeD: 'envelope',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-cherry-blossom',
    name: 'Cherry Blossom',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'blush',
    font: 'cormorant',
    photo: 'cover',
    description: "Olcha guli: pushti suratlar mozaikasi va nafis serif.",
    traits: ['Seasons', 'Spring', 'Cherry blossom', 'Mosaic'],
    threeD: 'none',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-fresh-botanical',
    name: 'Fresh Botanical',
    category: 'nikoh',
    layout: 'program-timeline',
    palette: 'sage',
    font: 'jost',
    photo: 'secondary',
    description: "Yangi botanika: yashil barglar va vaqt chizig'i.",
    traits: ['Seasons', 'Spring', 'Botanical', 'Fresh'],
    threeD: 'book',
    style: 'four-seasons',
    featured: true,
  },
  // Summer
  {
    id: 'season-mediterranean-summer',
    name: 'Mediterranean Summer',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'mediterraneanTile',
    font: 'cormorant',
    photo: 'cover',
    description: "O'rta dengiz yoz: terrakota va jurnal bo'linishi.",
    traits: ['Seasons', 'Summer', 'Mediterranean', 'Editorial'],
    threeD: 'envelope',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-sunset-romance',
    name: 'Sunset Romance',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'velvetRomance',
    font: 'cormorant',
    photo: 'cover',
    description: "Quyosh botishi: qorong'u fon va romantik tipografiya.",
    traits: ['Seasons', 'Summer', 'Sunset', 'Romance'],
    threeD: 'envelope',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-coastal-wedding',
    name: 'Coastal Wedding',
    category: 'nikoh',
    layout: 'ribbon',
    palette: 'sand',
    font: 'jost',
    photo: 'cover',
    description: "Sohil to'yi: qum rangi va lenta motivi.",
    traits: ['Seasons', 'Summer', 'Coastal', 'Beach'],
    threeD: 'none',
    style: 'four-seasons',
    featured: true,
  },
  // Autumn
  {
    id: 'season-autumn-leaves',
    name: 'Autumn Leaves',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'foldedRust',
    font: 'cormorant',
    photo: 'cover',
    description: "Kuz barglari: zang rang va vertikal sarlavha.",
    traits: ['Seasons', 'Autumn', 'Leaves', 'Warm'],
    threeD: 'book',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-burgundy-harvest',
    name: 'Burgundy Harvest',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'burgundyRomance',
    font: 'cormorant',
    photo: 'cover',
    description: "Bordo hosil: qorong'i bordo va oltin chiziqlar.",
    traits: ['Seasons', 'Autumn', 'Burgundy', 'Harvest'],
    threeD: 'envelope',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-vintage-autumn',
    name: 'Vintage Autumn',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'vintagePainting',
    font: 'cormorant',
    photo: 'secondary',
    description: "Vintage kuz: eski qog'oz va tipo bosma uslubi.",
    traits: ['Seasons', 'Autumn', 'Vintage', 'Paper'],
    threeD: 'none',
    style: 'four-seasons',
    featured: true,
  },
  // Winter
  {
    id: 'season-snow-white',
    name: 'Snow White',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'ivory',
    font: 'cormorant',
    photo: 'secondary',
    description: "Qor oq: sof fil suyagi va klassik ramka.",
    traits: ['Seasons', 'Winter', 'Snow', 'White'],
    threeD: 'envelope',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-winter-palace',
    name: 'Winter Palace',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'midnightCelestial',
    font: 'jost',
    photo: 'cover',
    description: "Qish saroyi: yulduzli tun va raqamlangan panjara.",
    traits: ['Seasons', 'Winter', 'Palace', 'Celestial'],
    threeD: 'book',
    style: 'four-seasons',
    featured: true,
  },
  {
    id: 'season-frosted-botanical',
    name: 'Frosted Botanical',
    category: 'nikoh',
    layout: 'duotone-band',
    palette: 'ivoryBotanical',
    font: 'inter',
    photo: 'cover',
    description: "Muzlagan botanika: ochiq fon va nozik tipografiya.",
    traits: ['Seasons', 'Winter', 'Frosted', 'Botanical'],
    threeD: 'none',
    style: 'four-seasons',
    featured: true,
  },
];

finalSeeds.push(...fourSeasonsSeeds);

/**
 * Pressed Flowers — Botanical Art. Eight wedding templates built around
 * pressed botanical specimens: wildflowers, lavender, a full rose, an
 * archival specimen sheet, a meadow border, a herbarium sheet, cherry
 * blossom branches and a garden wreath. Each has its own composition in
 * `components/invitation/pressedFlowers.tsx`.
 */
const pressedFlowerSeeds: TemplateSeed[] = [
  {
    id: 'pressed-wildflower-memories',
    name: 'Wildflower Memories',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'pressWildflower',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Yovvoyi gullar: romashka, ko'ksuv va loladan bosilgan shoxcha iliq krem qog'ozda.",
    traits: ['Pressed flowers', 'Wildflower', 'Botanical', 'Botanical art'],
    threeD: 'none',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-lavender-paper',
    name: 'Lavender Paper',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'pressLavender',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Lavanda qog'ozi: bog'langan lavanda shoxlari va ingichka vertikal chiziq bilan nafis xat.",
    traits: ['Pressed flowers', 'Lavender', 'Paper', 'Botanical'],
    threeD: 'envelope',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-rose',
    name: 'Pressed Rose',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'pressRose',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Bosilgan atirgul: katta quritilgan atirgul va ravoq shaklidagi portret juftligi.",
    traits: ['Pressed flowers', 'Rose', 'Arch', 'Romantic'],
    threeD: 'envelope',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-botanical-archive',
    name: 'Botanical Archive',
    category: 'nikoh',
    layout: 'index-list',
    palette: 'pressArchive',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Botanika arxivi: gerbariy varag'i, lenta bilan yopishtirilgan surat va paporotnik shoxi.",
    traits: ['Pressed flowers', 'Archive', 'Herbarium', 'Specimen'],
    threeD: 'none',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-meadow-romance',
    name: 'Meadow Romance',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'pressMeadow',
    font: 'cormorant',
    photo: 'cover',
    description:
      "O'tloq romans: oval portret, yovvoyi gullar va pastda o'tloq chegarasi.",
    traits: ['Pressed flowers', 'Meadow', 'Oval', 'Romance'],
    threeD: 'book',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-herbarium',
    name: 'Herbarium',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'pressHerbarium',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Gerbaray varag'i: ikki yonida paporotnik shoxlari va burchakli yorliq bloki.",
    traits: ['Pressed flowers', 'Herbarium', 'Fern', 'Museum'],
    threeD: 'none',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-vintage-blossom',
    name: 'Vintage Blossom',
    category: 'nikoh',
    layout: 'ribbon',
    palette: 'pressVintage',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Vintage gul: olma gullari shoxlari, qadimiy qog'oz va ravoq portret.",
    traits: ['Pressed flowers', 'Blossom', 'Vintage', 'Cherry'],
    threeD: 'envelope',
    style: 'pressed-flowers',
    featured: true,
  },
  {
    id: 'pressed-natural-garden',
    name: 'Natural Garden',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'pressGarden',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Tabiiy bog': barglar va gullardan to'qilgan gulchambar ichida dumaloq portret.",
    traits: ['Pressed flowers', 'Garden', 'Wreath', 'Natural'],
    threeD: 'book',
    style: 'pressed-flowers',
    featured: true,
  },
];

finalSeeds.push(...pressedFlowerSeeds);

/**
 * Wax Seal & Handmade — Luxury Stationery. Eight wedding templates built
 * around handmade paper, wax seals, envelopes and ribbon: Classic Wax Seal,
 * Handmade Ivory, Vintage Envelope, Deckle Edge Paper, Burgundy Seal, Floral
 * Wax, Ribbon Envelope and Heritage Letter. Each has its own composition in
 * `components/invitation/waxSeal.tsx` and a wax seal monogram from the couple's
 * initials.
 */
const waxSealSeeds: TemplateSeed[] = [
  {
    id: 'wax-classic-seal',
    name: 'Classic Wax Seal',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'waxIvory',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Klassik mum muhr: qizil mum muhri, lenta uchlari va ikki ingichka ramka ichida markazlashgan serif.",
    traits: ['Wax Seal', 'Classic', 'Stationery', 'Monogram'],
    threeD: 'envelope',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-handmade-ivory',
    name: 'Handmade Ivory',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'waxHandmade',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qo'l yasalgan fil suyagi: deckle qirrali varaq, lenta bilan yopishtirilgan surat va mum muhr.",
    traits: ['Wax Seal', 'Handmade', 'Ivory', 'Deckle'],
    threeD: 'none',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-vintage-envelope',
    name: 'Vintage Envelope',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'waxVintage',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Vintage konvert: ochilgan konvert cho'ntagidan ko'tarilayotgan xat va mum muhr.",
    traits: ['Wax Seal', 'Envelope', 'Vintage', 'Letter'],
    threeD: 'envelope',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-deckle-edge',
    name: 'Deckle Edge Paper',
    category: 'nikoh',
    layout: 'minimal-type',
    palette: 'waxDeckle',
    font: 'cormorant',
    photo: 'secondary',
    description:
      "Deckle qirrali qog'oz: ikki qatlam qo'lda yirtilgan varaq va pastda mumli muhr.",
    traits: ['Wax Seal', 'Deckle edge', 'Handmade paper', 'Minimal'],
    threeD: 'none',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-burgundy-seal',
    name: 'Burgundy Seal',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'waxBurgundy',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Bordo mum muhr: oltin chiziqlar, fil suyagi panel va katta bordo mum muhri.",
    traits: ['Wax Seal', 'Burgundy', 'Gold', 'Luxury'],
    threeD: 'book',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-floral-seal',
    name: 'Floral Wax',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'waxFloral',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Gulli mum: atirgul rangli mum muhr atrofida qo'lda chizilgan gul shoxlari va ravoq portret.",
    traits: ['Wax Seal', 'Floral', 'Botanical', 'Rose'],
    threeD: 'none',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-ribbon-envelope',
    name: 'Ribbon Envelope',
    category: 'nikoh',
    layout: 'ribbon',
    palette: 'waxRibbon',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Lentali konvert: atlas lenta bilan bog'langan konvert, kamon va ustida mum muhr.",
    traits: ['Wax Seal', 'Ribbon', 'Envelope', 'Satin'],
    threeD: 'envelope',
    style: 'wax-stationery',
    featured: true,
  },
  {
    id: 'wax-heritage-letter',
    name: 'Heritage Letter',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'waxHeritage',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Meros maktubi: chiziqli eski xat varag'i, marka portreti, pochta tamg'asi va mum muhr.",
    traits: ['Wax Seal', 'Heritage', 'Letter', 'Postmark'],
    threeD: 'book',
    style: 'wax-stationery',
    featured: true,
  },
];

finalSeeds.push(...waxSealSeeds);

/**
 * Luxury Packaging — Multi-Layer Invitation Experiences. Eight wedding
 * stationery sets with stacked paper, vellum, satin ribbon, cards, a floral
 * envelope, glass overlay, folder and flat-lay: Layered Vellum, Ribbon
 * Package, Multi-card Suite, Floral Envelope, Transparent Overlay, Luxury
 * Folder, Folded Invitation and Royal Stationery Set. Each has its own
 * composition in `components/invitation/luxuryPackaging.tsx` and a monogram
 * medallion built from the couple's initials.
 */
const luxuryPackagingSeeds: TemplateSeed[] = [
  {
    id: 'pack-layered-vellum',
    name: 'Layered Vellum',
    category: 'nikoh',
    layout: 'letterpress',
    palette: 'packVellum',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qatlamli vellum: muzdek vellum varaq portret va kartochka ustida, xat va bosh harflar medalyoni vellumda bosilgan.",
    traits: ['Luxury Packaging', 'Vellum', 'Layered', 'Stationery'],
    threeD: 'envelope',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-ribbon-package',
    name: 'Ribbon Package',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'packRibbon',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Lentali qadoq: atlas lenta bilan o‘ralgan qatlamli qadoq, kamon va bosh harflar medalyoni bilan muhrlangan.",
    traits: ['Luxury Packaging', 'Ribbon', 'Satin bow', 'Package'],
    threeD: 'book',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-multi-card-suite',
    name: 'Multi-card Suite',
    category: 'nikoh',
    layout: 'mosaic-collage',
    palette: 'packSuite',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Ko‘p kartali to‘plam: asosiy taklifnoma ikki yon kartochka ustida, yuqori chetida bosh harflar dumaloq medalyoni.",
    traits: ['Luxury Packaging', 'Card suite', 'Layered cards', 'Monogram'],
    threeD: 'book',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-floral-envelope',
    name: 'Floral Envelope',
    category: 'nikoh',
    layout: 'floral-arch',
    palette: 'packFloralEnv',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Gulli konvert: gulli chizilgan ichlikli ochiq konvertdan ko‘tarilayotgan xat varaq, ikki burchakda atirgul shoxlari.",
    traits: ['Luxury Packaging', 'Floral', 'Envelope', 'Garden roses'],
    threeD: 'envelope',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-transparent-overlay',
    name: 'Transparent Overlay',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'packOverlay',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Shaffof shisha panel: to‘liq portret ustida muzdek shaffof panel, ikkinchi siljigan oyna va sana yorlig‘i.",
    traits: ['Luxury Packaging', 'Glass overlay', 'Frosted', 'Full photo'],
    threeD: 'none',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-luxury-folder',
    name: 'Luxury Folder',
    category: 'nikoh',
    layout: 'classic-frame',
    palette: 'packFolder',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Hashamatli papka: qattiq yashil papka ichida fil suyagi kartochka, V-kesim cho‘ntakda medalyon va yakuniy satr.",
    traits: ['Luxury Packaging', 'Folder', 'Pocket', 'Rigid'],
    threeD: 'book',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-folded-invitation',
    name: 'Folded Invitation',
    category: 'nikoh',
    layout: 'minimal-type',
    palette: 'packFolded',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Buklangan taklifnoma: buklanish chizig‘i bo‘ylab ochilgan ikki qavatli karta, yuqori qavatda portret va ismlar.",
    traits: ['Luxury Packaging', 'Folded card', 'Bi-fold', 'Crease'],
    threeD: 'book',
    style: 'luxury-packaging',
    featured: true,
  },
  {
    id: 'pack-royal-stationery',
    name: 'Royal Stationery Set',
    category: 'nikoh',
    layout: 'night-gold',
    palette: 'packRoyal',
    font: 'cormorant',
    photo: 'cover',
    description:
      "Qirollik stansiyasi: to‘q ko‘k fonda oltin hoshiyali to‘plam — asosiy karta, dastur kartasi, konvert, surat va yorliq.",
    traits: ['Luxury Packaging', 'Royal', 'Gold foil', 'Flat-lay'],
    threeD: 'envelope',
    style: 'luxury-packaging',
    featured: true,
  },
];

finalSeeds.push(...luxuryPackagingSeeds);

// Backwards-compatible exports

export const SEEDS: TemplateSeed[] = finalSeeds;

export const TEMPLATES: Template[] = finalSeeds.map((s) => ({
  ...s,
  palette: PALETTES[s.palette] ?? PALETTES.ivory,
  createdAt: SEED_DATE,
}));

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
