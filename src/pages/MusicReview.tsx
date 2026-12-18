import { useEffect, useMemo, useRef, useState } from 'react';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { reportError } from '../lib/errors';
import { fill, useLanguage } from '../lib/i18n';
import {
  MUSIC_CANDIDATES,
  MUSIC_CATEGORIES,
  TRACKS,
  formatDuration,
  loopSeconds,
  musicEngine,
  trackDurationSeconds,
  trackRights,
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
  const { tr } = useLanguage();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [note, setNote] = useState<string | null>(null);
  const previewRef = useRef<HTMLAudioElement | null>(null);
  /** Bumped on every preview start so a slow play() cannot win a newer click. */
  const previewRequest = useRef(0);

  useEffect(() => {
    setVerdicts(loadVerdicts());
    return () => {
      previewRequest.current += 1;
      musicEngine.pause();
      const audio = previewRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        previewRef.current = null;
      }
    };
  }, []);

  const save = (next: Record<string, Verdict>) => {
    setVerdicts(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setNote(tr('mrNoteStorage'));
    }
  };

  const setVerdict = (id: string, verdict: Verdict) => {
    save({ ...verdicts, [id]: verdict });
  };

  /** Stops the preview element and frees its network buffer. */
  const stopPreview = () => {
    previewRequest.current += 1;
    const audio = previewRef.current;
    if (!audio) return;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    previewRef.current = null;
  };

  const stopAll = () => {
    musicEngine.pause();
    stopPreview();
    setLoadingId(null);
    setPlayingId(null);
  };

  const toggleTrack = async (track: MusicTrack) => {
    if (playingId === track.id) {
      stopAll();
      return;
    }
    stopAll();
    setNote(null);
    setLoadingId(track.id);
    const ok = await musicEngine.play(track.id, 0.5);
    setLoadingId(null);
    // A newer click may have replaced this start; the engine guard decides.
    if (!ok) {
      setPlayingId(null);
      setNote(musicEngine.lastError ?? tr('mrNotePlay'));
      return;
    }
    setPlayingId(track.id);
  };

  const toggleCandidate = (candidate: MusicCandidate) => {
    if (playingId === candidate.id) {
      stopAll();
      return;
    }
    stopAll();
    setNote(null);
    if (!candidate.previewUrl) {
      setNote(tr('mrNoteExternal'));
      return;
    }
    // Only one preview element is reused; the engine is already stopped above.
    const audio = previewRef.current ?? new Audio();
    previewRef.current = audio;
    const token = previewRequest.current;
    audio.src = candidate.previewUrl;
    audio.preload = 'auto';
    setLoadingId(candidate.id);
    audio.onended = () => {
      if (token !== previewRequest.current) return;
      setPlayingId(null);
    };
    audio.onerror = () => {
      if (token !== previewRequest.current) return;
      reportError(new Error('Audio preview failed to load'), {
        area: 'audio',
        action: 'music-review-preview',
      });
      setLoadingId(null);
      setPlayingId(null);
      setNote(tr('mrNotePreview'));
    };
    void audio.play().then(
      () => {
        if (token !== previewRequest.current) {
          audio.pause();
          return;
        }
        setLoadingId(null);
        setPlayingId(candidate.id);
      },
      (error: unknown) => {
        if (token !== previewRequest.current) return;
        setLoadingId(null);
        setPlayingId(null);
        const name = error instanceof DOMException ? error.name : '';
        if (name !== 'NotAllowedError') {
          reportError(error, { area: 'audio', action: 'music-review-play' });
        }
        setNote(
          name === 'NotAllowedError'
            ? tr('mrBlocked')
            : tr('mrNotAllowed'),
        );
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
    const tracks = TRACKS.map((track) => {
      const rights = trackRights(track);
      return {
        id: track.id,
        title: track.title,
        artist: track.artist ?? rights.holder,
        category: track.category,
        source: track.src ?? 'synthesised',
        durationSeconds: track.durationSeconds ?? null,
        licence: rights.licence,
        licenceUrl: rights.licenceUrl,
        credit: rights.credit,
        kind: rights.kind,
        commercialUse: rights.commercialUse,
        attributionRequired: rights.attributionRequired,
        shareAlike: rights.shareAlike,
        status: track.src ? 'integrated' : 'synthesised',
        verdict: verdicts[track.id] ?? 'undecided',
      };
    });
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
          {tr('mrVerdictApproved')}
        </button>
        <button
          type="button"
          className={`chip${verdict === 'rejected' ? ' is-active' : ''}`}
          onClick={() => setVerdict(id, 'rejected')}
        >
          {tr('mrVerdictRejected')}
        </button>
        <button
          type="button"
          className={`chip${verdict === 'undecided' ? ' is-active' : ''}`}
          onClick={() => setVerdict(id, 'undecided')}
        >
          {tr('mrVerdictWaiting')}
        </button>
      </div>
    );
  };

  return (
    <div className="page mr">
      <Seo title={tr('mrSeo')} noindex />
      <header className="mr__head">
        <span className="eyebrow">{tr('mrEyebrow')}</span>
        <h1 className="display display--md">{tr('mrTitle')}</h1>
        <p className="lede">{tr('mrLede')}</p>
        <div className="mr__counts">
          <span>{fill(tr('mrTotal'), { count: counts.total })}</span>
          <span>{fill(tr('mrApproved'), { count: counts.approved })}</span>
          <span>{fill(tr('mrRejected'), { count: counts.rejected })}</span>
          <span>{fill(tr('mrWaiting'), { count: counts.waiting })}</span>
        </div>
        <button type="button" className="btn btn--secondary btn--sm" onClick={exportReport}>
          <Icon name="download" size={14} />
          {tr('mrExport')}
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
                      aria-label={isPlaying ? fill(tr('mrStopAria'), { title: track.title }) : fill(tr('mrListenAria'), { title: track.title })}
                      aria-busy={loadingId === track.id}
                    >
                      {loadingId === track.id ? (
                        <span className="spinner mr__spinner" />
                      ) : (
                        <Icon name={isPlaying ? 'pause' : 'play'} size={15} />
                      )}
                    </button>

                    <div className="mr__body">
                      <span className="mr__title">
                        {track.title}
                        <span className={`mr__tag${track.src ? ' is-real' : ''}`}>
                          {track.src ? tr('mrRecord') : tr('mrSynth')}
                        </span>
                      </span>
                      <span className="mr__meta">
                        {track.artist ?? track.subtitle}
                        {track.src
                          ? ` · ${formatDuration(trackDurationSeconds(track))} ${tr('mrFullRecord')}`
                          : ` · ${track.tempo} BPM · ${formatDuration(loopSeconds(track))} ${tr('mrCycle')}`}
                      </span>
                      <span className="mr__source">
                        {track.licenceUrl ? (
                          <a href={track.licenceUrl} target="_blank" rel="noreferrer noopener">
                            {track.licence}
                          </a>
                        ) : (
                          track.licence ?? tr('mrOwnSynth')
                        )}
                        {track.sourceUrl ? (
                          <>
                            {' · '}
                            <a href={track.sourceUrl} target="_blank" rel="noreferrer noopener">
                              {tr('mrSource')}
                            </a>
                          </>
                        ) : null}
                      </span>
                      {trackRights(track).attributionRequired ? (
                        <span className="mr__credit">
                          {fill(tr('mrCredit'), { credit: trackRights(track).credit })}
                        </span>
                      ) : null}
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
                        isPlaying ? fill(tr('mrStopAria'), { title: candidate.title }) : fill(tr('mrListenAria'), { title: candidate.title })
                      }
                      aria-busy={loadingId === candidate.id}
                    >
                      {loadingId === candidate.id ? (
                        <span className="spinner mr__spinner" />
                      ) : (
                        <Icon name={isPlaying ? 'pause' : 'play'} size={15} />
                      )}
                    </button>

                    <div className="mr__body">
                      <span className="mr__title">
                        {candidate.title}
                        <span className="mr__tag">{tr("mrCandidate")}</span>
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
                          {tr('mrSource')}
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
        {tr('mrFoot')}
      </p>
    </div>
  );
}
