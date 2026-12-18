import type { SVGProps } from 'react';

export type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-down'
  | 'expand'
  | 'search'
  | 'heart'
  | 'plus'
  | 'send'
  | 'help'
  | 'edit'
  | 'trash'
  | 'copy'
  | 'share'
  | 'eye'
  | 'calendar'
  | 'users'
  | 'music'
  | 'sparkles'
  | 'check'
  | 'close'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'undo'
  | 'redo'
  | 'download'
  | 'qr'
  | 'book'
  | 'envelope'
  | 'laptop'
  | 'phone'
  | 'tablet'
  | 'lock'
  | 'settings'
  | 'grid'
  | 'list'
  | 'upload'
  | 'volume'
  | 'mute'
  | 'pause'
  | 'play'
  | 'external'
  | 'alert'
  | 'image'
  | 'palette'
  | 'type'
  | 'map-pin'
  | 'clock'
  | 'star'
  | 'archive';

const PATHS: Record<IconName, string[]> = {
  'arrow-right': ['M4 12h15', 'M13 6l6 6-6 6'],
  'arrow-left': ['M20 12H5', 'M11 6l-6 6 6 6'],
  'arrow-down': ['M12 4v15', 'M6 13l6 6 6-6'],
  expand: ['M9 4H4v5', 'M15 20h5v-5', 'M20 9V4h-5', 'M4 15v5h5'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'M20 20l-4.2-4.2'],
  heart: ['M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.65-7 9-7 9Z'],
  plus: ['M12 5v14', 'M5 12h14'],
  edit: ['M4 20h4l10-10-4-4L4 16v4Z', 'M14 6l4 4'],
  trash: ['M5 7h14', 'M9 7V5h6v2', 'M7 7l1 13h8l1-13'],
  copy: ['M9 9h11v11H9z', 'M4 20V4h11'],
  share: ['M12 16V4', 'M8 8l4-4 4 4', 'M4 14v5h16v-5'],
  send: ['M8 20l4-5 4 5-4-5Z', 'M16 20l-4-5-4 5Z'],
  eye: ['M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  help: ['M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2', 'M10 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'], 
  calendar: ['M4 5h16v16H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  users: [
    'M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
    'M10 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M17 5.5a3.5 3.5 0 0 1 0 7',
    'M21 20v-2a4 4 0 0 0-3-3.8',
  ],
  music: [
    'M9 18V5l11-2v13',
    'M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  ],
  sparkles: [
    'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z',
    'M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z',
  ],
  check: ['M4 12.5l5 5L20 6'],
  close: ['M5 5l14 14', 'M19 5L5 19'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  undo: ['M9 7H4V2', 'M4 7a9 9 0 1 1-1 8'],
  redo: ['M15 7h5V2', 'M20 7a9 9 0 1 0 1 8'],
  download: ['M12 4v12', 'M7 11l5 5 5-5', 'M4 20h16'],
  qr: [
    'M4 4h6v6H4z',
    'M14 4h6v6h-6z',
    'M4 14h6v6H4z',
    'M14 14h2v2h-2z',
    'M18 14h2v2h-2z',
    'M14 18h2v2h-2z',
    'M18 18h2v2h-2z',
  ],
  book: ['M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4Z', 'M20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4V4Z'],
  envelope: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  laptop: ['M5 5h14v11H5z', 'M2 19h20'],
  phone: ['M7 2h10v20H7z', 'M11 18h2'],
  tablet: ['M5 2h14v20H5z', 'M11 19h2'],
  lock: ['M6 10h12v11H6z', 'M9 10V7a3 3 0 0 1 6 0v3'],
  settings: [
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H2.9a2 2 0 1 1 0-4H3a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.9V3.8a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z',
  ],
  grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  upload: ['M12 17V5', 'M7 10l5-5 5 5', 'M4 20h16'],
  volume: ['M4 9h3l4-4v14l-4-4H4z', 'M16 9a4 4 0 0 1 0 6', 'M18.5 6.5a8 8 0 0 1 0 11'],
  mute: ['M4 9h3l4-4v14l-4-4H4z', 'M16 9l5 6', 'M21 9l-5 6'],
  pause: ['M9 5v14', 'M15 5v14'],
  play: ['M7 4l13 8-13 8V4Z'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v6H4V6h6'],
  alert: ['M12 3l9 17H3L12 3Z', 'M12 9v5', 'M12 17h.01'],
  image: ['M4 5h16v14H4z', 'M4 15l4-4 4 4 3-3 5 5', 'M9 9.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'],
  palette: [
    'M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.4 3H16a2 2 0 0 0-1.4 3.4A2 2 0 0 1 12 21Z',
    'M7.5 11a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    'M11 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    'M15.5 8.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  ],
  type: ['M4 6V4h16v2', 'M12 4v16', 'M9 20h6'],
  'map-pin': [
    'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z',
    'M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  ],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3.5 2'],
  star: ['M12 3l2.9 6.1 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3.1 1.2-6.5L2.5 10l6.6-.9L12 3Z'],
  archive: ['M3 4h18v4H3z', 'M5 8v12h14V8', 'M9 12h6'],
};

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

export function Icon({ name, size = 18, strokeWidth = 1.4, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name].map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
