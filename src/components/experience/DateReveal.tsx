import { useState, useEffect } from 'react';
import { Icon } from '../Icon';
import '../../styles/experience.css';
import { formatMonth, useLanguage } from '../../lib/i18n';

interface DateRevealProps {
  isoDate: string;
  longDate: string;
  timeText?: string;
  weekday: string;
  className?: string;
}

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function DateReveal({ isoDate, longDate, timeText, weekday, className }: DateRevealProps) {
  const { language, tr } = useLanguage();
  const [reduced, setReduced] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const s = () => setReduced(q.matches);
    s();
    q.addEventListener('change', s);
    return () => q.removeEventListener('change', s);
  }, []);

  const date = parseIsoDate(isoDate);
  if (!date) return null;

  const day = date.getDate();
  const monthName = formatMonth(date.getMonth(), language);
  const year = date.getFullYear();

  if (reduced) {
    return (
      <section className={`xp-date-reveal${className ? ` ${className}` : ''}`} aria-label={tr('date')}>
        <div className="xp-datereveal__inner">
          <p className="xp-datereveal__big">
            <span>{day}</span>
            <span className="xp-datereveal__month">{monthName} <em>{year}</em></span>
          </p>
          <p className="xp-datereveal__sub">
            {weekday}
            {timeText ? ` · ${timeText}` : ''}
          </p>
          <p className="xp-datereveal__full">{longDate}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={`xp-date-reveal${className ? ` ${className}` : ''}`} aria-label={tr('date')}>
      <div className="xp-datereveal__inner">
        <span className="xp-eyebrow">{tr('date')}</span>
        <button
          type="button"
          className={`xp-datereveal__stage${revealed ? ' is-revealed' : ''}`}
          onClick={() => setRevealed(true)}
          aria-expanded={revealed}
          aria-label={revealed ? longDate : "Sanani ko'rish uchun bosing"}
        >
          <span className="xp-datereveal__clue" aria-hidden={revealed}>
            <Icon name="calendar" size={22} />
            <span>{tr('dateRevealHint')}</span>
          </span>
          <span className="xp-datereveal__face" aria-hidden={!revealed}>
            <span className="xp-datereveal__day">{day}</span>
            <span className="xp-datereveal__month">
              {monthName} <em>{year}</em>
            </span>
            <span className="xp-datereveal__sub">
              {weekday}
              {timeText ? ` · ${timeText}` : ''}
            </span>
          </span>
        </button>
        <p className="xp-datereveal__hint" aria-hidden="true">
          {revealed ? longDate : ''}
        </p>
      </div>
    </section>
  );
}
