import type { Invitation } from '../../lib/types';
import { resolveTemplatePhoto } from '../../lib/invitation';
import { resolveCinematic } from '../../lib/cinematic';
import { experienceVariant } from '../../lib/experience';

import { Icon } from '../Icon';
import { formatDate, useLanguage } from '../../lib/i18n';

interface CinematicIntroProps {
  invitation: Invitation;
  onOpen: () => void;
  /** Called inside the tap, so the browser allows audio to start. */
  onMusic: () => void;
  musicPlaying: boolean;
  hasMusic: boolean;
  /** The invitation timeline owns the exit; the cover fades under the 3D scene. */
  leaving: boolean;
}

/**
 * The first screen a guest ever sees: one photograph, the couple's names, the
 * date, and a single invitation to open. Everything is animated with transform
 * and opacity only, and the whole cover fades away once the seal is pressed.
 */
export function CinematicIntro({
  invitation,
  onOpen,
  onMusic,
  musicPlaying,
  hasMusic,
  leaving,
}: CinematicIntroProps) {
  const { language, tr } = useLanguage();
  const cinematic = resolveCinematic(invitation);
  // The welcome cover and the film that follows it must share one image, so
  // the guest never sees the picture change the moment they tap “open”.
  const cover = cinematic.enabled ? cinematic.poster : resolveTemplatePhoto(invitation, 'cover');
  const variant = experienceVariant(invitation);
  const { content } = invitation;

  const open = () => {
    if (leaving) return;
    // Audio starts inside the gesture; the timeline starts the rest.
    onMusic();
    onOpen();
  };

  return (
    <div
      className={`intro intro--${variant}${leaving ? ' is-leaving' : ''}${
        invitation.design.palette.dark ? ' is-dark' : ''
      }`}
      data-font={invitation.design.font}
    >
      <div className="intro__media" aria-hidden="true">
        <img src={cover} alt="" />
        <span className="intro__veil" />
        <span className="intro__grain" />
      </div>

      <div className="intro__top">
        <span className="intro__studio">Taklifnoma</span>
        {hasMusic ? (
          <button
            type="button"
            className={`intro__music${musicPlaying ? ' is-on' : ''}`}
            onClick={onMusic}
            aria-label={musicPlaying ? 'Musiqani to‘xtatish' : 'Musiqa qo‘yish'}
          >
            <Icon name="music" size={15} />
            <span>{musicPlaying ? 'Ijro etilmoqda' : 'Musiqa'}</span>
          </button>
        ) : null}
      </div>

      <div className="intro__center">
        <span className="intro__hair" aria-hidden="true" />
        <span className="intro__seal" aria-hidden="true">
          <Icon name="heart" size={15} />
        </span>
        <p className="intro__kicker">{tr('introKicker')}</p>
        <h1 className="intro__names">
          <span>{content.firstName}</span>
          {content.secondName ? (
            <>
              <em>va</em>
              <span>{content.secondName}</span>
            </>
          ) : null}
        </h1>
        <p className="intro__date">
          {formatDate(content.dateISO, language)}
          {content.timeText ? <span> · {content.timeText}</span> : null}
        </p>

        <button type="button" className="intro__open" onClick={open}>
          <span className="intro__open-ring" aria-hidden="true">
            <Icon name="lock" size={18} />
          </span>
          <span className="intro__open-label">{tr('introOpen')}</span>
        </button>

        <p className="intro__hint">{tr('introHint')}</p>
      </div>

      <div className="intro__foot">
        <span>{content.eventTitle}</span>
        <span aria-hidden="true">·</span>
        <span>{content.venue || 'Manzil taklifnomada'}</span>
      </div>
    </div>
  );
}
