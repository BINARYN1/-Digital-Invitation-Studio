import { useEffect, useMemo, useState } from 'react';
import { UZ_MONTHS, UZ_WEEKDAYS } from '../../lib/format';
import { WEEKDAY_SHORT, monthMatrix, parseIsoDate } from '../../lib/experience';
import { Icon } from '../Icon';

interface CalendarCardProps {
  /** Event date, `YYYY-MM-DD`. */
  iso: string;
}

/**
 * A real, navigable month calendar. The event day is marked with a solid
 * accent seal; today gets a hairline ring. Nothing is clickable except the
 * month arrows — a guest cannot "book" a date, so no fake affordance.
 */
export function CalendarCard({ iso }: CalendarCardProps) {
  const event = useMemo(() => parseIsoDate(iso), [iso]);
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => ({
    year: event?.getFullYear() ?? today.getFullYear(),
    month: event?.getMonth() ?? today.getMonth(),
  }));

  useEffect(() => {
    if (!event) return;
    setCursor({ year: event.getFullYear(), month: event.getMonth() });
  }, [iso, event]);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor]);
  const isEventMonth =
    !!event && event.getFullYear() === cursor.year && event.getMonth() === cursor.month;

  const shift = (delta: number) => {
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <div className="xp-cal">
      <div className="xp-cal__head">
        <button
          type="button"
          className="xp-cal__nav"
          onClick={() => shift(-1)}
          aria-label="Oldingi oy"
        >
          <Icon name="chevron-left" size={15} />
        </button>
        <div className="xp-cal__title">
          <span>{UZ_MONTHS[cursor.month]}</span>
          <strong>{cursor.year}</strong>
        </div>
        <button
          type="button"
          className="xp-cal__nav"
          onClick={() => shift(1)}
          aria-label="Keyingi oy"
        >
          <Icon name="chevron-right" size={15} />
        </button>
      </div>

      <div className="xp-cal__grid" role="grid" aria-label={`${UZ_MONTHS[cursor.month]} ${cursor.year} kalendari`}>
        {WEEKDAY_SHORT.map((day) => (
          <span key={day} className="xp-cal__weekday" role="columnheader">
            {day}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span key={`gap-${index}`} className="xp-cal__cell is-empty" />;
          const marked =
            isEventMonth &&
            !!event &&
            event.getDate() === day &&
            event.getMonth() === cursor.month &&
            event.getFullYear() === cursor.year;
          const isToday =
            day === today.getDate() &&
            cursor.month === today.getMonth() &&
            cursor.year === today.getFullYear();
          return (
            <span
              key={`day-${day}`}
              role="gridcell"
              className={`xp-cal__cell${marked ? ' is-event' : ''}${isToday ? ' is-today' : ''}`}
              aria-label={`${day} ${UZ_MONTHS[cursor.month]} ${cursor.year}${
                marked ? ` — ${UZ_WEEKDAYS[event?.getDay() ?? 0]}, tadbir kuni` : ''
              }`}
              aria-current={marked ? 'date' : undefined}
            >
              {day}
            </span>
          );
        })}
      </div>

      <div className="xp-cal__foot">
        <span>
          <i className="xp-cal__dot" aria-hidden="true" /> Tadbir kuni
        </span>
        {!isEventMonth && event ? (
          <button
            type="button"
            className="xp-cal__jump"
            onClick={() => setCursor({ year: event.getFullYear(), month: event.getMonth() })}
          >
            Tadbir oyiga qaytish
          </button>
        ) : null}
      </div>
    </div>
  );
}
