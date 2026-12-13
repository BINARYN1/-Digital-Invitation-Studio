import { useEffect, useRef, useState } from 'react';
import { getTrack, musicEngine, MUSIC_CATEGORIES } from '../../lib/music';
import { Icon } from '../Icon';
import '../../styles/music-player.css';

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
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [muted, setMuted] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  const track = getTrack(trackId);
  const category = track ? MUSIC_CATEGORIES.find((item) => item.id === track.category) : null;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!host.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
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

  return (
    <div className="xp-music" ref={host}>
      <button
        type="button"
        className={`xp-icon${playing ? ' is-on' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={playing ? 'Musiqa' : 'Musiqa yoqish'}
        aria-expanded={open}
        title={track ? `${track.title} — ${track.mood}` : 'Musiqa'}
      >
        <Icon name={playing ? 'pause' : 'music'} size={16} />
      </button>

      {open ? (
        <div className="xp-music__panel" role="dialog" aria-label="Musiqa">
          <div className="xp-music__head">
            <span className="xp-music__kicker">{category?.label ?? 'Musiqa'}</span>
            <span className="xp-music__title">{track?.title ?? 'Tanlanmagan'}</span>
            <span className="xp-music__mood">{track?.subtitle ?? ''}</span>
          </div>

          <div className="xp-music__row">
            <button
              type="button"
              className="xp-music__play"
              onClick={onToggle}
              aria-label={playing ? 'To‘xtatish' : 'Ijro etish'}
            >
              <Icon name={playing ? 'pause' : 'play'} size={15} />
              <span>{playing ? 'To‘xtatish' : 'Ijro etish'}</span>
            </button>
            <button
              type="button"
              className={`xp-music__mute${muted ? ' is-on' : ''}`}
              onClick={toggleMute}
              aria-label={muted ? 'Ovozni yoqish' : 'Ovozsiz'}
            >
              <Icon name={muted ? 'mute' : 'volume'} size={15} />
            </button>
          </div>

          <label className="xp-music__volume">
            <span>Ovoz</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(event) => applyVolume(Number(event.target.value))}
              aria-label="Ovoz balandligi"
            />
            <span className="xp-music__value">{Math.round((muted ? 0 : volume) * 100)}</span>
          </label>

          <p className="xp-music__note">Musiqa faqat siz boshlaganingizda yangraydi.</p>
        </div>
      ) : null}
    </div>
  );
}
