import { useMemo, useState } from 'react';
import type { ViewRecord } from '../../lib/types';
import { relativeTime } from '../../lib/format';
import { Icon } from '../Icon';
import '../../styles/analytics.css';

interface ViewsPanelProps {
  views: ViewRecord[];
  /** Guest list, used to name the people behind personal links. */
  guestNames: Record<string, string>;
  /** Answers, used for the invitation's RSVP conversion. */
  rsvps: { answer: 'yes' | 'no' | 'maybe' }[];
  /** A server read is in flight; an empty chart is not a zero yet. */
  loading?: boolean;
  /** Server read failed; the numbers below are the last known ones. */
  error?: string | null;
  /** ISO time of the last successful server read. */
  syncedAt?: string | null;
  /** The server stopped at its 500-row response cap. */
  viewsCapped?: boolean;
}

const DAY = 24 * 60 * 60 * 1000;

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/**
 * Real traffic from the records the studio already stores: no estimated
 * numbers and no IP addresses. "Unique" means one random session id (or one
 * guest link), so a reload does not inflate the count.
 */
export function ViewsPanel({
  views,
  guestNames,
  rsvps,
  loading = false,
  error = null,
  syncedAt = null,
  viewsCapped = false,
}: ViewsPanelProps) {
  const [range, setRange] = useState<7 | 14 | 30>(14);

  const data = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Array.from({ length: range }, (_, index) => {
      const date = new Date(today.getTime() - (range - 1 - index) * DAY);
      return { key: dayKey(date), date, count: 0 };
    });
    const byKey = new Map(days.map((day) => [day.key, day]));

    views.forEach((view) => {
      const at = new Date(view.at);
      if (Number.isNaN(at.getTime())) return;
      const bucket = byKey.get(dayKey(at));
      if (bucket) bucket.count += 1;
    });

    const visitorKey = (view: ViewRecord) => view.visitorId ?? view.guestId ?? view.id;
    const unique = new Set(views.map(visitorKey)).size;

    const perVisitor = new Map<string, number>();
    views.forEach((view) => {
      const key = visitorKey(view);
      perVisitor.set(key, (perVisitor.get(key) ?? 0) + 1);
    });
    const repeat = [...perVisitor.values()].filter((count) => count > 1).length;

    const attending = rsvps.filter((rsvp) => rsvp.answer === 'yes').length;
    const conversion = unique > 0 ? Math.round((attending / unique) * 100) : 0;
    const sorted = [...views].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    const first = sorted[0] ?? null;
    const last = sorted[sorted.length - 1] ?? null;
    const todayCount = byKey.get(dayKey(today))?.count ?? 0;
    const peak = Math.max(1, ...days.map((day) => day.count));

    const devices = {
      mobile: views.filter((view) => view.device === 'mobile').length,
      tablet: views.filter((view) => view.device === 'tablet').length,
      desktop: views.filter((view) => view.device === 'desktop').length,
    };

    const people = new Map<string, number>();
    views.forEach((view) => {
      if (!view.guestId) return;
      people.set(view.guestId, (people.get(view.guestId) ?? 0) + 1);
    });
    const opened = [...people.entries()]
      .map(([guestId, count]) => ({ guestId, count, name: guestNames[guestId] ?? 'Noma’lum mehmon' }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recent = [...views]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 6)
      .map((view) => ({
        id: view.id,
        at: view.at,
        device: view.device,
        name: view.guestId ? guestNames[view.guestId] ?? null : null,
      }));

    return {
      days,
      recent,
      unique,
      repeat,
      attending,
      conversion,
      first,
      last,
      todayCount,
      peak,
      devices,
      opened,
    };
  }, [views, guestNames, rsvps, range]);

  return (
    <section className="panel views-panel">
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Tashriflar</h2>
          <span className="small">
            Oxirgi {range} kun · IP manzil saqlanmaydi, faqat qurilma turi va vaqt · {data.attending}{' '}
            tasdiq
          </span>
          {loading ? (
            <span className="small views-panel__source" role="status">
              <span className="spinner" /> Server ma’lumotlari yuklanmoqda…
            </span>
          ) : error ? (
            <span className="small views-panel__source" role="alert">
              Server ma’lumotlari olinmadi: {error}
            </span>
          ) : syncedAt ? (
            <span className="small views-panel__source">
              Serverdan: {relativeTime(syncedAt)}
              {viewsCapped ? ' · oxirgi 500 tashrif ko‘rsatilgan' : ''}
            </span>
          ) : null}
          <div className="seg views-panel__range" role="group" aria-label="Davr">
            {([7, 14, 30] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={`seg__item${range === value ? ' is-active' : ''}`}
                onClick={() => setRange(value)}
              >
                {value} kun
              </button>
            ))}
          </div>
        </div>
        <span className="views-panel__total">
          <Icon name="eye" size={14} /> {views.length} ko‘rish
        </span>
      </div>

      {views.length === 0 ? (
        <p className="small views-panel__empty">
          Hali tashrif yo‘q. Havolani ulashing — birinchi ochilish shu yerda ko‘rinadi.
        </p>
      ) : (
        <>
          <div className="views-panel__stats">
            <div>
              <span className="views-panel__label">Unikal</span>
              <strong>{data.unique}</strong>
            </div>
            <div>
              <span className="views-panel__label">Qaytgan</span>
              <strong>{data.repeat}</strong>
            </div>
            <div>
              <span className="views-panel__label">Bugun</span>
              <strong>{data.todayCount}</strong>
            </div>
            <div>
              <span className="views-panel__label">RSVP konversiya</span>
              <strong>{data.conversion}%</strong>
            </div>
            <div>
              <span className="views-panel__label">Birinchi</span>
              <strong>{data.first ? relativeTime(data.first.at) : '—'}</strong>
            </div>
            <div>
              <span className="views-panel__label">Oxirgi</span>
              <strong>{data.last ? relativeTime(data.last.at) : '—'}</strong>
            </div>
          </div>

          <div className="views-chart" role="img" aria-label={`Oxirgi ${range} kunda ${views.length} ta ko‘rish`}>
            {data.days.map((day, index) => (
              <div className="views-chart__col" key={day.key}>
                <span
                  className={`views-chart__bar${day.count === 0 ? ' is-empty' : ''}`}
                  style={{ height: `${Math.max(4, (day.count / data.peak) * 100)}%` }}
                  title={`${day.date.getDate()}.${day.date.getMonth() + 1} — ${day.count} ko‘rish`}
                />
                {index % 2 === 0 ? (
                  <span className="views-chart__tick">
                    {day.date.getDate()}.{String(day.date.getMonth() + 1).padStart(2, '0')}
                  </span>
                ) : (
                  <span className="views-chart__tick" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>

          <div className="views-panel__foot">
            <div className="views-devices">
              {(
                [
                  { label: 'Telefon', value: data.devices.mobile },
                  { label: 'Planshet', value: data.devices.tablet },
                  { label: 'Kompyuter', value: data.devices.desktop },
                ] as const
              ).map((device) => {
                const share = views.length > 0 ? Math.round((device.value / views.length) * 100) : 0;
                return (
                  <div className="views-devices__row" key={device.label}>
                    <span>{device.label}</span>
                    <span className="views-devices__bar" aria-hidden="true">
                      <span style={{ width: `${share}%` }} />
                    </span>
                    <span className="small">
                      {device.value} · {share}%
                    </span>
                  </div>
                );
              })}
            </div>

            {data.opened.length > 0 ? (
              <div className="views-people">
                <span className="views-panel__label">Shaxsiy havola bilan ochganlar</span>
                <ul>
                  {data.opened.map((person) => (
                    <li key={person.guestId}>
                      <span>{person.name}</span>
                      <span className="small">{person.count} marta</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="views-recent">
              <span className="views-panel__label">So‘nggi tashriflar</span>
              <ul>
                {data.recent.map((visit) => (
                  <li key={visit.id}>
                    <span>
                      {new Date(visit.at).toLocaleString('uz-UZ', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="small">
                      {visit.name ?? visit.device}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
