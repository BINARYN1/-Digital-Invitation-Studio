import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import '../../styles/experience.css';

interface VoiceInvitationProps {
  /** Full text to read aloud (names, message, date, venue). */
  text: string;
  kicker?: string;
  label?: string;
}

/**
 * Voice invitation: reads the invitation aloud with the Web Speech API.
 * No library, no network. Cancels automatically on unmount or when the
 * guest switches the language elsewhere. Unsupported browsers see a
 * quiet note instead of a broken button.
 */
export function VoiceInvitation({ text, kicker = 'Ovozli taklif', label = 'Taklifnomani tinglash' }: VoiceInvitationProps) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setSpeaking(false);
  }, []);

  useEffect(() => stop, [stop]);
  useEffect(() => stop, [text, stop]);

  const toggle = () => {
    if (!supported) return;
    if (speaking) {
      stop();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uz-UZ';
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onend = () => {
      utteranceRef.current = null;
      setSpeaking(false);
    };
    utterance.onerror = () => {
      utteranceRef.current = null;
      setSpeaking(false);
    };
    utteranceRef.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  if (!text.trim()) return null;

  return (
    <div className="xp-voice" role="group" aria-label={kicker}>
      <span className="xp-eyebrow">{kicker}</span>
      <button
        type="button"
        className={`xp-btn xp-voice__btn${speaking ? ' is-on' : ''}`}
        onClick={toggle}
        disabled={!supported}
        aria-pressed={speaking}
        aria-label={speaking ? 'Ovozli o‘qishni to‘xtatish' : label}
      >
        <Icon name={speaking ? 'pause' : 'volume'} size={15} />
        {speaking ? 'Tinglash to‘xtatilmoqda…' : supported ? label : 'Ovoz bu brauzerda qo‘llanmaydi'}
      </button>
      {speaking ? (
        <span className="xp-voice__wave" aria-hidden="true">
          <span /><span /><span /><span />
        </span>
      ) : null}
    </div>
  );
}
