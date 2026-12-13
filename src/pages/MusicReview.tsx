import { useEffect, useMemo, useRef, useState } from 'react';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import {
  MUSIC_CANDIDATES,
  MUSIC_CATEGORIES,
  TRACKS,
  formatDuration,
  loopSeconds,
  musicEngine,
  type MusicCandidate,
  type MusicTrack,
} from '../lib/music';
import '../styles/music-review.css';

type Verdict = 'approved' | 'rejected' | 'undecided';

const STORAGE_KEY = 'taklifnoma.music-review.v1';

function loadVerdicts(): Record<string, Verdict> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Verdict>) : {};
  } catch {
    return {};
  }
}

/**
 * The listening room. Integrated recordings play from our own server, discovered
 * candidates stream from their source. A human marks each one approved or
 * rejected; nothing here claims a track sounds good.
 */
export function MusicReviewPage() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [note, setNote] = useState<string | null>(null);
  const previewRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setVerdicts(loadVerdicts());
    return () => {
      musicEngine.pause();
      previewRef.current?.pause();
    };
  }, []);

  const save = (next: Record<string, Verdict>) => {
    setVerdicts(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setNote('Brauzer xotirasi yopiq — baholash saqlanmadi.');
    }
  };

  const setVerdict = (id: string, verdict: Verdict) => {
    save({ ...verdicts, [id]: verdict });
  };

  const stopAll = () => {
    musicEngine.pause();
    previewRef.current?.pause();
    setPlayingId(null);
  };

  const toggleTrack = async (track: MusicTrack) => {
    if (playingId === track.id) {
      stopAll();
      return;
    }
    stopAll();
    const ok = await musicEngine.play(track.id, 0.5);
    setPlayingId(ok ? track.id : null);
    setNote(ok ? null : 'Bu trekni hozir ijro etib bo‘lmadi.');
  };

  const toggleCandidate = (candidate: MusicCandidate) => {
    if (playingId === candidate.id) {
      stopAll();
      return;
    }
    stopAll();
    if (!candidate.previewUrl) {
      setNote('Bu yozuv faqat manba saytida tinglanadi.');
      return;
    }
    const audio = previewRef.current ?? new Audio();
    previewRef.current = audio;
    audio.src = candidate.previewUrl;
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => {
      setPlayingId(null);
      setNote('Namunani yuklab bo‘lmadi. Manba havolasini ochib ko‘ring.');
    };
    void audio.play().then(
      () => setPlayingId(candidate.id),
      () => {
        setPlayingId(null);
        setNote('Brauzer ijro etishga ruxsat bermadi.');
      },
    );
  };

  const counts = useMemo(() => {
    const all = [...TRACKS.map((t) => t.id), ...MUSIC_CANDIDATES.map((c) => c.id)];
    const approved = all.filter((id) => verdicts[id] === 'approved').length;
    const rejected = all.filter((id) => verdicts[id] === 'rejected').length;
    return { total: all.length, approved, rejected, waiting: all.length - approved - rejected };
  }, [verdicts]);

  const exportReport = () => {
    const tracks = TRACKS.map((track) => ({
      id: track.id,
      title: track.title,
      artist: track.artist ?? 'original synthesis of this project',
      category: track.category,
      source: track.src ?? 'synthesised',
      licence: track.licence ?? 'project original',
      licenceUrl: track.licenceUrl ?? null,
      status: track.src ? 'integrated' : 'synthesised',
      verdict: verdicts[track.id] ?? 'undecided',
    }));
    const candidates = MUSIC_CANDIDATES.map((candidate) => ({
      id: candidate.id,
      title: candidate.title,
      artist: candidate.artist,
      category: candidate.category,
      source: candidate.sourceUrl,
      licence: candidate.licence,
      licenceUrl: candidate.licenceUrl,
      status: candidate.status,
      verdict: verdicts[candidate.id] ?? 'undecided',
    }));
    const blob = new Blob(
      [JSON.stringify({ reviewedAt: new Date().toISOString(), tracks, candidates }, null, 2)],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'music-review.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const verdictButtons = (id: string) => {
    const verdict = verdicts[id] ?? 'undecided';
    return (
      <div className="mr__verdicts" role="group" aria-label="Baho">
        <button
          type="button"
          className={`chip${verdict === 'approved' ? ' is-active' : ''}`}
          onClick={() => setVerdict(id, 'approved')}
        >
          Tasdiqlandi
        </button>
        <button
          type="button"
          className={`chip${verdict === 'rejected' ? ' is-active' : ''}`}
          onClick={() => setVerdict(id, 'rejected')}
        >
          Rad etildi
        </button>
        <button
          type="button"
          className={`chip${verdict === 'undecided' ? ' is-active' : ''}`}
          onClick={() => setVerdict(id, 'undecided')}
        >
          Kutilmoqda
        </button>
      </div>
    );
  };

  return (
    <div className="page mr">
      <Seo title="Musiqa tekshiruvi — Taklifnoma Studio" noindex />
      <header className="mr__head">
        <span className="eyebrow">Ichki sahifa</span>
        <h1 className="display display--md">Musiqa tekshiruvi</h1>
        <p className="lede">
          Har bir yozuvni tinglang va «Tasdiqlandi» yoki «Rad etildi» deb belgilang. Baho shu
          brauzerda saqlanadi. Men audio eshita olmayman — bu baho faqat sizniki.
        </p>
        <div className="mr__counts">
          <span>Jami: {counts.total}</span>
          <span>Tasdiqlandi: {counts.approved}</span>
          <span>Rad etildi: {counts.rejected}</span>
          <span>Kutilmoqda: {counts.waiting}</span>
        </div>
        <button type="button" className="btn btn--secondary btn--sm" onClick={exportReport}>
          <Icon name="download" size={14} />
          Hisobotni yuklab olish
        </button>
        {note ? <p className="mr__note">{note}</p> : null}
      </header>

      {MUSIC_CATEGORIES.map((category) => {
        const tracks = TRACKS.filter((track) => track.category === category.id);
        const candidates = MUSIC_CANDIDATES.filter((candidate) => candidate.category === category.id);
        return (
          <section key={category.id} className="mr__group">
            <div className="mr__group-head">
              <h2 className="display display--sm">{category.label}</h2>
              <span className="small">{category.note}</span>
            </div>

            <ul className="mr__list">
              {tracks.map((track) => {
                const verdict = verdicts[track.id] ?? 'undecided';
                const isPlaying = playingId === track.id;
                return (
                  <li key={track.id} className={`mr__row is-${verdict}`}>
                    <button
                      type="button"
                      className={`mr__play${isPlaying ? ' is-on' : ''}`}
                      onClick={() => void toggleTrack(track)}
                      aria-label={isPlaying ? `${track.title}ni to‘xtatish` : `${track.title}ni eshitish`}
                    >
                      <Icon name={isPlaying ? 'pause' : 'play'} size={15} />
                    </button>

                    <div className="mr__body">
                      <span className="mr__title">
                        {track.title}
                        <span className={`mr__tag${track.src ? ' is-real' : ''}`}>
                          {track.src ? 'Yozuv' : 'Sintez'}
                        </span>
                      </span>
                      <span className="mr__meta">
                        {track.artist ?? track.subtitle}
                        {track.src
                          ? ` · ${formatDuration(loopSeconds(track))} tsikl`
                          : ` · ${track.tempo} BPM · ${formatDuration(loopSeconds(track))} tsikl`}
                      </span>
                      <span className="mr__source">
                        {track.licenceUrl ? (
                          <a href={track.licenceUrl} target="_blank" rel="noreferrer noopener">
                            {track.licence}
                          </a>
                        ) : (
                          track.licence ?? 'Loyihaning o‘z sintezi'
                        )}
                        {track.sourceUrl ? (
                          <>
                            {' · '}
                            <a href={track.sourceUrl} target="_blank" rel="noreferrer noopener">
                              Manba
                            </a>
                          </>
                        ) : null}
                      </span>
                    </div>

                    {verdictButtons(track.id)}
                  </li>
                );
              })}

              {candidates.map((candidate) => {
                const verdict = verdicts[candidate.id] ?? 'undecided';
                const isPlaying = playingId === candidate.id;
                return (
                  <li key={candidate.id} className={`mr__row mr__row--cand is-${verdict}`}>
                    <button
                      type="button"
                      className={`mr__play${isPlaying ? ' is-on' : ''}`}
                      onClick={() => toggleCandidate(candidate)}
                      aria-label={
                        isPlaying ? `${candidate.title}ni to‘xtatish` : `${candidate.title}ni eshitish`
                      }
                    >
                      <Icon name={isPlaying ? 'pause' : 'play'} size={15} />
                    </button>

                    <div className="mr__body">
                      <span className="mr__title">
                        {candidate.title}
                        <span className="mr__tag">Nomzod</span>
                      </span>
                      <span className="mr__meta">
                        {candidate.artist} · {candidate.genre} · {candidate.duration}
                      </span>
                      <span className="mr__source">
                        <a href={candidate.licenceUrl} target="_blank" rel="noreferrer noopener">
                          {candidate.licence}
                        </a>
                        {' · '}
                        <a href={candidate.sourceUrl} target="_blank" rel="noreferrer noopener">
                          Manba
                        </a>
                        {candidate.note ? ` · ${candidate.note}` : null}
                      </span>
                    </div>

                    {verdictButtons(candidate.id)}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="mr__foot small">
        «Yozuv» — litsenziyasi tekshirilgan va <code>public/audio/</code> ichida turgan fayl.
        «Nomzod» — topilgan, lekin hali yuklanmagan yozuv; u manba serveridan ijro etiladi.
        «Sintez» — loyihaning o‘z sintezi, faqat zaxira sifatida.
      </p>
    </div>
  );
}
