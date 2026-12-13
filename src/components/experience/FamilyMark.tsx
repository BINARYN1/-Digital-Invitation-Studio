interface FamilyMarkProps {
  /** 1–7, the signature film family of the template. */
  family: number;
  className?: string;
}

/**
 * One line-art mark per film family. The seven families share the same page
 * engine, so this small signature is what tells a guest which collection they
 * are looking at: swans, stars, a botanical sprig, an envelope, birds, an oval
 * or an arch. Drawn as strokes, so it inherits the invitation accent colour and
 * costs nothing to load.
 */
export function FamilyMark({ family, className }: FamilyMarkProps) {
  const common = {
    viewBox: '0 0 72 28',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: className ? `family-mark ${className}` : 'family-mark',
  };

  switch (family) {
    case 1:
      // Two swans on still water.
      return (
        <svg {...common}>
          <path d="M30 20c-4 0-7-3-7-6 0-4 3-6 6-6 2 0 3 1 3 3 0 2-2 3-4 3" />
          <path d="M23 11l-2-3 3 .5" />
          <path d="M42 20c4 0 7-3 7-6 0-4-3-6-6-6-2 0-3 1-3 3 0 2 2 3 4 3" />
          <path d="M49 11l2-3-3 .5" />
          <path d="M8 23c8 2 16 2 24 0M40 23c8 2 16 2 24 0" opacity=".55" />
        </svg>
      );
    case 2:
      // Crescent moon and three stars.
      return (
        <svg {...common}>
          <path d="M26 5a9 9 0 1 0 8 14 8 8 0 0 1-8-14Z" />
          <path d="M44 8l1.2 2.6L48 12l-2.8 1.4L44 16l-1.2-2.6L40 12l2.8-1.4L44 8Z" />
          <path d="M54 17l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7Z" />
          <circle cx="34" cy="21" r=".9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 3:
      // A botanical sprig.
      return (
        <svg {...common}>
          <path d="M36 24V6" />
          <path d="M36 12c-5 0-8-3-8-7 5 0 8 3 8 7Z" />
          <path d="M36 18c5 0 8-3 8-7-5 0-8 3-8 7Z" />
          <path d="M36 24c-3 0-5-2-5-4 3 0 5 2 5 4Z" opacity=".6" />
        </svg>
      );
    case 4:
      // An envelope with a wax seal.
      return (
        <svg {...common}>
          <rect x="22" y="7" width="28" height="16" rx="1.5" />
          <path d="M22 8l14 9 14-9" />
          <circle cx="36" cy="17" r="2.6" fill="currentColor" stroke="none" opacity=".85" />
        </svg>
      );
    case 5:
      // Two birds over a flower.
      return (
        <svg {...common}>
          <path d="M18 12c3-3 6-3 8 0-3 1-6 1-8 0Z" />
          <path d="M46 12c3-3 6-3 8 0-3 1-6 1-8 0Z" />
          <path d="M36 22V13" />
          <path d="M36 13c-3-3-6-2-7 1 3 1 5 1 7-1Z" />
          <path d="M36 13c3-3 6-2 7 1-3 1-5 1-7-1Z" />
          <circle cx="36" cy="13" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 6:
      // An oval frame.
      return (
        <svg {...common}>
          <ellipse cx="36" cy="14" rx="11" ry="9" />
          <ellipse cx="36" cy="14" rx="7.5" ry="6" opacity=".5" />
          <circle cx="36" cy="14" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      // An architectural arch.
      return (
        <svg {...common}>
          <path d="M24 23V14a12 12 0 0 1 24 0v9" />
          <path d="M28 23v-9a8 8 0 0 1 16 0v9" opacity=".5" />
          <path d="M36 5v4" />
          <path d="M20 23h32" opacity=".6" />
        </svg>
      );
  }
}
