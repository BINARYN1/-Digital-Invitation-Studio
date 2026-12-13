/**
 * Thin line ornaments drawn from scratch. They take the palette's accent
 * through `currentColor`, so every template gets the same drawing in its own
 * ink instead of a baked-in image.
 */

export function Rings({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `xp-orn xp-orn--rings ${className}` : 'xp-orn xp-orn--rings'}
      viewBox="0 0 96 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="38" cy="30" rx="15" ry="15" transform="rotate(-14 38 30)" />
      <ellipse cx="40" cy="30" rx="15" ry="15" transform="rotate(-14 40 30)" opacity="0.55" />
      <ellipse cx="58" cy="30" rx="15" ry="15" transform="rotate(12 58 30)" />
      <path d="M32 15.5l4.5-6 4.5 6-4.5 3.5z" />
      <path d="M30 36.5c2.4 1.4 5.4 1.4 7.8 0" opacity="0.6" />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `xp-orn xp-orn--divider ${className}` : 'xp-orn xp-orn--divider'}
      viewBox="0 0 160 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 6h62" opacity="0.5" />
      <path d="M98 6h62" opacity="0.5" />
      <path d="M80 1.5l3.5 4.5-3.5 4.5-3.5-4.5z" />
    </svg>
  );
}

/** A small line drawing of a domed hall, used above the venue block. */
export function Hall({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `xp-orn xp-orn--hall ${className}` : 'xp-orn xp-orn--hall'}
      viewBox="0 0 120 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 84h104" />
      <path d="M14 84V46M106 84V46" />
      <path d="M14 46c0-25 20-40 46-40s46 15 46 40" />
      <path d="M40 46v38M80 46v38" opacity="0.55" />
      <path d="M60 14v-8" />
      <path d="M56 8h8" />
      <path d="M46 84V58a14 14 0 0 1 28 0v26" />
      <path d="M24 54h6M90 54h6" opacity="0.55" />
    </svg>
  );
}
