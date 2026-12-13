import type { DecorKind } from '../../lib/cinematic-script';
import '../../styles/scene-decor.css';

/**
 * The decorative layer of one film family. It is fixed behind the page, drawn
 * with CSS and inline SVG only, and never takes a pointer event. Each family
 * gets one motif, not all of them: the decoration is part of the film's voice.
 */
export function SceneDecor({ kind }: { kind: DecorKind }) {
  if (kind === 'petals') {
    return (
      <div className="xp-decor xp-decor--petals" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className="xp-petal" style={{ ['--i' as string]: index }} />
        ))}
      </div>
    );
  }

  if (kind === 'stars') {
    return (
      <div className="xp-decor xp-decor--stars" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <span key={index} className="xp-star" style={{ ['--i' as string]: index }} />
        ))}
      </div>
    );
  }

  if (kind === 'leaves') {
    return (
      <div className="xp-decor xp-decor--leaves" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <svg key={index} className="xp-leaf" style={{ ['--i' as string]: index }} viewBox="0 0 40 80">
            <path d="M20 2C6 22 6 58 20 78C34 58 34 22 20 2Z" />
            <path d="M20 8V72" />
          </svg>
        ))}
      </div>
    );
  }

  if (kind === 'ribbon') {
    return (
      <div className="xp-decor xp-decor--ribbon" aria-hidden="true">
        <span className="xp-ribbon" />
      </div>
    );
  }

  if (kind === 'birds') {
    return (
      <div className="xp-decor xp-decor--birds" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <svg key={index} className="xp-bird" style={{ ['--i' as string]: index }} viewBox="0 0 48 24">
            <path d="M2 18C10 6 18 6 24 14C30 6 38 6 46 18" />
          </svg>
        ))}
      </div>
    );
  }

  if (kind === 'oval') {
    return (
      <div className="xp-decor xp-decor--oval" aria-hidden="true">
        <span className="xp-oval" />
      </div>
    );
  }

  return (
    <div className="xp-decor xp-decor--arch" aria-hidden="true">
      <span className="xp-arch" />
    </div>
  );
}
