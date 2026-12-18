import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import '../../styles/experience.css';

interface ScratchRevealProps {
  kicker?: string;
  message: string;
  image?: string;
  hint?: string;
}

/**
 * A "scratch to reveal" surprise card, inspired by interactive digital
 * invitations: a gold foil hides a secret message until the guest scratches
 * it away. Reduced motion and touch-less environments show the message
 * directly.
 */
export function ScratchReveal({
  kicker = 'Surprise',
  message,
  image,
  hint = 'Surting — sir ochiladi',
}: ScratchRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [reduced, setReduced] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const drawCover = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Gold foil gradient.
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#e8d4a0');
    grad.addColorStop(0.35, '#d4af6a');
    grad.addColorStop(0.65, '#b88a3e');
    grad.addColorStop(1, '#e8d4a0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle diagonal shimmer lines.
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = '#fff6dc';
    ctx.lineWidth = 1;
    for (let i = -rect.height; i < rect.width + rect.height; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + rect.height, rect.height);
      ctx.stroke();
    }
    ctx.restore();

    // Hint text.
    ctx.fillStyle = 'rgba(43, 38, 31, 0.78)';
    ctx.font = '600 0.72rem "Jost", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint.toUpperCase(), rect.width / 2, rect.height / 2);
  }, [hint]);

  useEffect(() => {
    if (reduced || revealed) return;
    drawCover();
    const onResize = () => drawCover();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [reduced, revealed, drawCover]);

  const sampleProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    const { width, height } = canvas;
    if (width === 0 || height === 0) return 0;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    const total = data.length / 4;
    // Sample every 16th pixel for speed.
    for (let i = 3; i < data.length; i += 4 * 16) {
      if (data[i] === 0) cleared += 16;
    }
    const pct = cleared / total;
    setProgress(pct);
    if (pct > 0.55 && !revealed) setRevealed(true);
    return pct;
  }, [revealed]);

  const scratch = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container || revealed) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const x = (clientX - rect.left) * dpr;
      const y = (clientY - rect.top) * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22 * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    },
    [revealed],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    drawingRef.current = true;
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
    scratch(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || revealed) return;
    scratch(event.clientX, event.clientY);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    sampleProgress();
  };

  if (reduced) {
    return (
      <section className="xp-scratch" aria-label="Surprise">
        <div className="xp-scratch__inner">
          {kicker ? <span className="xp-eyebrow">{kicker}</span> : null}
          {image ? (
            <img className="xp-scratch__image" src={image} alt="" loading="lazy" />
          ) : null}
          <p className="xp-scratch__message">{message}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="xp-scratch" aria-label="Surprise">
      <div className="xp-scratch__inner">
        {kicker ? <span className="xp-eyebrow">{kicker}</span> : null}
        <div
          ref={containerRef}
          className={`xp-scratch__card${revealed ? ' is-revealed' : ''}`}
        >
          <div className="xp-scratch__hidden">
            {image ? <img className="xp-scratch__image" src={image} alt="" loading="lazy" /> : null}
            <p className="xp-scratch__message">{message}</p>
          </div>
          {!revealed ? (
            <canvas
              ref={canvasRef}
              className="xp-scratch__foil"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
              aria-hidden="true"
            />
          ) : null}
          {!revealed && progress > 0 ? (
            <span className="xp-scratch__progress" aria-hidden="true">
              {Math.round(progress * 100)}%
            </span>
          ) : null}
        </div>
        {revealed ? (
          <p className="xp-scratch__done" role="status">
            <Icon name="sparkles" size={14} /> Ochildi!
          </p>
        ) : (
          <>
            <p className="xp-scratch__hint">{hint}</p>
            <button
              type="button"
              className="xp-btn xp-btn--ghost xp-scratch__reveal"
              onClick={() => setRevealed(true)}
            >
              Sirni ochish
            </button>
          </>
        )}
      </div>
    </section>
  );
}
