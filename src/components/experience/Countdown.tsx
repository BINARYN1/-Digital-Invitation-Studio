import { useEffect, useState } from 'react';
import { fill, useLanguage } from '../../lib/i18n';

interface CountdownProps {
  /** Epoch milliseconds of the event start, or null when the date is invalid. */
  target: number | null;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Live countdown with tabular digits; pauses on the second the event starts. */
export function Countdown({ target }: CountdownProps) {
  const { tr } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (target === null) return null;

  const diff = target - now;
  if (diff <= 0) {
    return (
      <div className="xp-count xp-count--past">
        <span className="xp-eyebrow">{tr('countdownToday')}</span>
        <p className="xp-count__past">{tr('countdownPassed')}</p>
      </div>
    );
  }

  const total = Math.floor(diff / 1000);
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  const units = [
    { label: tr('countdownDay'), value: String(days) },
    { label: tr('countdownHour'), value: pad(hours) },
    { label: tr('countdownMinute'), value: pad(minutes) },
    { label: tr('countdownSecond'), value: pad(seconds) },
  ];

  return (
    <div className="xp-count" role="timer" aria-live="off">
      <span className="xp-count__label">
        {days > 0 ? fill(tr('countdownBefore'), { count: days }) : tr('countdownSoon')}
      </span>
      <div className="xp-count__grid">
        {units.map((unit) => (
          <div key={unit.label} className="xp-count__cell">
            <span className="xp-count__value">
              <span key={unit.value}>{unit.value}</span>
            </span>
            <span className="xp-count__unit">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
