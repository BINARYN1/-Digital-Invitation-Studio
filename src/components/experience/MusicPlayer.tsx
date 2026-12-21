import { useEffect, useRef, useState } from 'react';
import {
  getTrack,
  musicEngine,
  MUSIC_CATEGORIES,
  trackLengthLabel,
  trackRights,
} from '../../lib/music';
import { Icon } from '../Icon';
import { useLanguage } from '../../lib/i18n';
import '../../styles/music-player.css';

const CATEGORY_KEYS = {
  romantic: 'musicCatRomantic',
  luxury: 'musicCatLuxury',
  traditional: 'musicCatTraditional',
  cinematic: 'musicCatCinematic',
  vintage: 'musicCatVintage',
  garden: 'musicCatGarden',
} as const;

interface MusicPlayerProps {
  trackId: string | null;
  initialVolume: number;
  playing: boolean;
  onToggle: () => void;
}

/**
 * A small, integrated music control: one icon in the bar, a quiet panel with
 * the track, its mood, a volume slider and a mute. It never autoplays; the
 * visitor starts the music and can stop it at any moment.
 */
export function MusicPlayer({ trackId, initialVolume, playing, onToggle }: MusicPlayerProps) {
  const { tr } = useLanguage();
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [buffering, setBuffering] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const track = getTrack(trackId);
  const rights = track ? trackRights(track) : null;
  const category = track ? MUSIC_CATEGORIES.find((item) => item.id === track.category) : null;
  const starting = busy && !playing;

  // A new invitation means a new starting volume.
  useEffect(() => {
    setVolume(initialVolume);
    setMuted(initialVolume === 0);
  }, [initialVolume, trackId]);

  // Loading and errors come from the engine, not from a local guess.
  useEffect(
    () =>
      musicEngine.subscribe((state) => {
        setBusy(state.loading);
        setError(state.error);
        setNotice(state.notice);
        setBuffering(state.buffering);
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    // `pointerdown` covers a mouse and a finger; a touch does not emit
    // `mousedown` on every browser until the tap has completed.
    const onDown = (event: PointerEvent) => {
      if (!host.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const applyVolume = (value: number) => {
    setVolume(value);
    setMuted(value === 0);
    musicEngine.setVolume(value);
  };

  const toggleMute = () => {
    if (muted || volume === 0) {
      setMuted(false);
      const restored = volume === 0 ? 0.55 : volume;
      setVolume(restored);
      musicEngine.setVolume(restored);
      return;
    }
    setMuted(true);
    musicEngine.setVolume(0);
  };

  const shownVolume = muted ? 0 : volume;

  return (
    <div className="xp-music" ref={host}>
      <button
        ref={triggerRef}
        type="button"
        className={`xp-icon${playing ? ' is-on' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={tr('musicControl')}
        aria-expanded={open}
        aria-controls="xp-music-panel"
        aria-busy={busy}
        title={track ? track.title : tr('musicControl')}
      >
        {starting || buffering ? (
          <span className="spinner xp-music__spinner" aria-hidden="true" />
        ) : (
          <Icon name={playing ? 'pause' : 'music'} size={16} />
        )}
      </button>

      {open ? (
        <div
          id="xp-music-panel"
          ref={panelRef}
          tabIndex={-1}
          className="xp-music__panel"
          role="dialog"
          aria-label={tr('musicControl')}
          aria-busy={busy}
        >
          <div className="xp-music__head">
            <span className="xp-music__kicker">
              {category ? tr(CATEGORY_KEYS[category.id]) : tr('musicControl')}
            </span>
            <span className="xp-music__title">{track?.title ?? tr('musicNoTrack')}</span>
            <span className="xp-music__mood">{track?.subtitle ?? ''}</span>
            {track && rights ? (
              <span className="xp-music__meta">
                {tr(rights.kind === 'recording' ? 'musicRecorded' : 'musicSynth')} · {trackLengthLabel(track)}
              </span>
            ) : null}
          </div>

          <div className="xp-music__row">
            <button
              type="button"
              className="xp-music__play"
              onClick={onToggle}
              disabled={starting || !track}
              aria-label={tr(playing ? 'musicStop' : 'musicPlay')}
              aria-busy={starting || buffering}
            >
              {starting ? (
                <span className="spinner xp-music__spinner" aria-hidden="true" />
              ) : (
                <Icon name={playing ? 'pause' : 'play'} size={15} />
              )}
              <span>{starting ? tr('commonLoading') : tr(playing ? 'musicStop' : 'musicPlay')}</span>
            </button>
            <button
              type="button"
              className={`xp-music__mute${muted ? ' is-on' : ''}`}
              onClick={toggleMute}
              aria-label={tr(muted ? 'musicMuteOn' : 'musicMuted')}
              aria-pressed={muted}
            >
              <Icon name={muted ? 'mute' : 'volume'} size={15} />
            </button>
          </div>

          <label className="xp-music__volume">
            <span>{tr('musicVolume')}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={shownVolume}
              onChange={(event) => applyVolume(Number(event.target.value))}
              aria-label={tr('musicVolumeAria')}
              aria-valuetext={`${Math.round(shownVolume * 100)}%`}
            />
            <span className="xp-music__value" aria-hidden="true">
              {Math.round(shownVolume * 100)}
            </span>
          </label>

          {error ? (
            <p className="xp-music__error" role="alert">
              {error}
            </p>
          ) : null}
          {!error && notice ? (
            <p className="xp-music__notice" role="status">
              {notice}
            </p>
          ) : null}

          {track && rights ? (
            <p className="xp-music__rights">
              {rights.licenceUrl ? (
                <a href={rights.licenceUrl} target="_blank" rel="noreferrer noopener">
                  {rights.licence}
                </a>
              ) : (
                rights.licence
              )}
              {rights.attributionRequired ? tr('musicAttribution') : ''}
            </p>
          ) : null}

          <p className="xp-music__note">
            {starting
              ? tr('musicLoadingNote')
              : buffering
                ? tr('musicBufferingNote')
                : tr('musicAutoplayNote')}
          </p>
        </div>
      ) : null}
    </div>
  );
}
