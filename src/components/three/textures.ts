import * as THREE from 'three';
import type { Invitation } from '../../lib/types';
import { FONTS } from '../../lib/templates/catalog';
import { formatLongDate } from '../../lib/format';

export type PageKind = 'names' | 'message' | 'details' | 'program';

interface Surface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

/**
 * Generated artwork is scaled down on weaker devices. Drawing happens in a
 * fixed base coordinate space, so only the backing canvas shrinks: the type
 * stays laid out identically, the upload gets cheaper.
 */
export interface TextureOptions {
  scale?: number;
  anisotropy?: number;
}

function surface(
  width: number,
  height: number,
  background: string,
  scale = 1,
): Surface | null {
  const canvas = document.createElement('canvas');
  const factor = Math.min(1, Math.max(0.4, scale));
  canvas.width = Math.max(64, Math.round(width * factor));
  canvas.height = Math.max(64, Math.round(height * factor));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  return { canvas, ctx };
}

function textureFrom(source: Surface | null, options?: TextureOptions): THREE.CanvasTexture | null {
  if (!source) return null;
  const texture = new THREE.CanvasTexture(source.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, Math.min(8, options?.anisotropy ?? 4));
  texture.needsUpdate = true;
  return texture;
}

function displayFont(invitation: Invitation, size: number, italic = false): string {
  const family = FONTS[invitation.design.font].family;
  return `${italic ? 'italic ' : ''}300 ${size}px ${family}`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function hairline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.stroke();
}

/** Invitation card printed inside the 3D envelope. */
export function createCardTexture(
  invitation: Invitation,
  options?: TextureOptions,
): THREE.CanvasTexture | null {
  const palette = invitation.design.palette;
  const { content } = invitation;
  const source = surface(1024, 700, palette.paper, options?.scale ?? 1);
  if (!source) return null;
  const { ctx } = source;

  ctx.strokeStyle = palette.line;
  ctx.strokeRect(40, 40, 944, 620);
  ctx.strokeRect(52, 52, 920, 596);

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.muted;
  ctx.font = '500 19px Inter, sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText(content.eventTitle.toUpperCase(), 512, 140);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = palette.ink;
  ctx.font = displayFont(invitation, 96);
  ctx.fillText(content.firstName || 'Ism', 512, 280);
  if (content.secondName) {
    ctx.fillStyle = palette.accent;
    ctx.font = displayFont(invitation, 44, true);
    ctx.fillText('&', 512, 330);
    ctx.fillStyle = palette.ink;
    ctx.font = displayFont(invitation, 96);
    ctx.fillText(content.secondName, 512, 420);
  }

  hairline(ctx, 432, 468, 160, palette.line);

  ctx.fillStyle = palette.ink;
  ctx.font = '400 24px Inter, sans-serif';
  ctx.fillText(formatLongDate(content.dateISO), 512, 522);
  ctx.fillStyle = palette.muted;
  ctx.font = '400 21px Inter, sans-serif';
  ctx.fillText(`${content.timeText} · ${content.venue}`, 512, 560);

  hairline(ctx, 372, 604, 280, palette.line);
  ctx.fillStyle = palette.muted;
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillText(content.address, 512, 640);

  return textureFrom(source, options);
}

export function createCoverTexture(
  invitation: Invitation,
  options?: TextureOptions,
): THREE.CanvasTexture | null {
  const palette = invitation.design.palette;
  const source = surface(900, 1240, palette.accent, options?.scale ?? 1);
  if (!source) return null;
  const { ctx } = source;

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, 792, 1132);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.strokeRect(68, 68, 764, 1104);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.letterSpacing = '7px';
  ctx.fillText(invitation.content.eventTitle.toUpperCase(), 450, 210);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#ffffff';
  ctx.font = displayFont(invitation, 104);
  ctx.fillText(invitation.content.firstName || 'Ism', 450, 520);
  if (invitation.content.secondName) {
    ctx.font = displayFont(invitation, 54, true);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillText('&', 450, 600);
    ctx.fillStyle = '#ffffff';
    ctx.font = displayFont(invitation, 104);
    ctx.fillText(invitation.content.secondName, 450, 720);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.moveTo(370, 790);
  ctx.lineTo(530, 790);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '400 23px Inter, sans-serif';
  ctx.fillText(formatLongDate(invitation.content.dateISO), 450, 860);

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '400 19px Inter, sans-serif';
  ctx.fillText(invitation.content.venue, 450, 900);

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '400 16px Inter, sans-serif';
  ctx.fillText('TAKLIFNOMA', 450, 1130);

  return textureFrom(source, options);
}

export function createPageTexture(
  invitation: Invitation,
  kind: PageKind,
  options?: TextureOptions,
): THREE.CanvasTexture | null {
  const palette = invitation.design.palette;
  const { content } = invitation;
  const source = surface(900, 1240, palette.paper, options?.scale ?? 1);
  if (!source) return null;
  const { ctx } = source;

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.muted;
  ctx.font = '500 17px Inter, sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText(content.eventTitle.toUpperCase(), 450, 150);
  ctx.letterSpacing = '0px';

  hairline(ctx, 150, 200, 600, palette.line);

  if (kind === 'names') {
    ctx.fillStyle = palette.ink;
    ctx.font = displayFont(invitation, 118);
    ctx.fillText(content.firstName || 'Ism', 450, 520);
    if (content.secondName) {
      ctx.fillStyle = palette.accent;
      ctx.font = displayFont(invitation, 56, true);
      ctx.fillText('&', 450, 620);
      ctx.fillStyle = palette.ink;
      ctx.font = displayFont(invitation, 118);
      ctx.fillText(content.secondName, 450, 760);
    }
    ctx.fillStyle = palette.muted;
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillText(content.firstParents, 450, 900);
    ctx.fillText(content.secondParents, 450, 940);
    ctx.fillStyle = palette.ink;
    ctx.font = '400 26px Inter, sans-serif';
    ctx.fillText(`${formatLongDate(content.dateISO)} · ${content.timeText}`, 450, 1090);
  }

  if (kind === 'message') {
    ctx.fillStyle = palette.ink;
    ctx.font = displayFont(invitation, 66, true);
    ctx.fillText('Taklif', 450, 330);
    ctx.font = '400 30px Inter, sans-serif';
    ctx.fillStyle = palette.ink;
    const lines = wrap(ctx, content.message, 620);
    lines.slice(0, 9).forEach((line, index) => {
      ctx.fillText(line, 450, 450 + index * 50);
    });
    hairline(ctx, 300, 900, 300, palette.line);
  }

  if (kind === 'details') {
    const rows: [string, string][] = [
      ['Sana', formatLongDate(content.dateISO)],
      ['Vaqt', content.timeText],
      ['Joy', content.venue],
      ['Manzil', content.address],
      ['Dress code', content.dressCode || 'Erkin'],
    ];
    rows.forEach(([label, value], index) => {
      const y = 380 + index * 150;
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.muted;
      ctx.font = '500 18px Inter, sans-serif';
      ctx.letterSpacing = '4px';
      ctx.fillText(label.toUpperCase(), 160, y);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = palette.ink;
      ctx.font = '400 30px Inter, sans-serif';
      const lines = wrap(ctx, value, 580);
      lines.slice(0, 2).forEach((line, lineIndex) => {
        ctx.fillText(line, 160, y + 44 + lineIndex * 38);
      });
      ctx.textAlign = 'center';
      hairline(ctx, 160, y + 100, 580, palette.line);
    });
  }

  if (kind === 'program') {
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.ink;
    ctx.font = displayFont(invitation, 62, true);
    ctx.fillText('Dastur', 450, 330);
    const items = content.program.slice(0, 6);
    items.forEach((item, index) => {
      const y = 460 + index * 118;
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.accent;
      ctx.font = displayFont(invitation, 34);
      ctx.fillText(item.time, 150, y);
      ctx.fillStyle = palette.ink;
      ctx.font = '400 26px Inter, sans-serif';
      ctx.fillText(item.title, 300, y);
      ctx.textAlign = 'center';
      hairline(ctx, 150, y + 42, 600, palette.line);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillText('Sizni kutamiz', 450, 1120);
  }

  return textureFrom(source, options);
}

/** Wax seal face: embossed monogram inside a beaded ring. */
export function createSealTexture(
  invitation: Invitation,
  options?: TextureOptions,
): THREE.CanvasTexture | null {
  const { palette } = invitation.design;
  const source = surface(256, 256, palette.accent, options?.scale ?? 1);
  if (!source) return null;
  const { ctx } = source;

  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 104, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.stroke();

  const initials =
    `${invitation.content.firstName.charAt(0)}${invitation.content.secondName.charAt(0)}`.toUpperCase() ||
    'T';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.font = `300 96px ${FONTS[invitation.design.font].family}`;
  ctx.fillText(initials, 130, 132);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillText(initials, 128, 128);

  return textureFrom(source, options);
}

/** Endpaper used on the inside of the book cover and the envelope lining. */
export function createEndpaperTexture(
  invitation: Invitation,
  options?: TextureOptions,
): THREE.CanvasTexture | null {
  const { palette } = invitation.design;
  const source = surface(512, 512, palette.paper, options?.scale ?? 1);
  if (!source) return null;
  const { ctx } = source;

  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1.2;
  const step = 64;
  for (let x = -512; x < 1024; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 512, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.lineTo(x + 512, 0);
    ctx.stroke();
  }

  ctx.fillStyle = palette.paper;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(256, 256, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  return textureFrom(source, options);
}
