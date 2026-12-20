import React from 'react';
import { useRef } from 'react';
import type { CSSProperties } from 'react';
import type { DecorationItem, Invitation } from '../../lib/types';
import { FONTS, layoutMeta } from '../../lib/templates/catalog';
import { nameSize } from '../../lib/typography';
import { recipeForTemplateId, type TemplateRecipe } from '../../lib/templates/identity';
import { darkRomanceKeyOf } from '../../lib/templates/darkRomance';
import { handPaintedKeyOf } from '../../lib/templates/handPainted';
import { unusualShapeKeyOf } from '../../lib/templates/unusualShapes';
import { heritageKeyOf } from '../../lib/templates/heritage';
import { royalKeyOf } from '../../lib/templates/royal';
import { pressedFlowerKeyOf } from '../../lib/templates/pressedFlowers';
import { waxSealKeyOf } from '../../lib/templates/waxSeal';
import { packagingKeyOf } from '../../lib/templates/luxuryPackaging';
import { LAYOUT_COMPONENTS } from './layouts';
import { DarkRomanceComposition } from './darkRomance';
import { HandPaintedComposition } from './handPainted';
import { UnusualShapeComposition } from './unusualShapes';
import { HeritageComposition } from './heritage';
import { RoyalComposition } from './royal';
import { PressedFlowersComposition } from './pressedFlowers';
import { WaxSealComposition } from './waxSeal';
import { LuxuryPackagingComposition } from './luxuryPackaging';
import { RecipeOrnament, RecipePattern, RecipePhotoCameo } from './RecipeLayer';
import '../../styles/layouts-extra.css';
import '../../styles/design-controls.css';
import '../../styles/template-identity.css';

interface CanvasProps {
  invitation: Invitation;
  /** Rendered QR image for the card layout, when available. */
  qrSrc?: string;
  /** Overrides the invitation message (used by the language switch). */
  messageOverride?: string;
  className?: string;
  /**
   * Editor only: called with the content key when a printed line is clicked.
   * Guests see no difference — the click handler is not attached.
   */
  onPick?: (field: string) => void;
  /** Allow dragging decorative elements on the canvas. */
  editableDecorations?: boolean;
  onDecorationsChange?: (next: DecorationItem[]) => void;
}

/** The 820×1180 invitation composition. */
export function InvitationCanvas({
  invitation,
  qrSrc,
  messageOverride,
  className,
  onPick,
  editableDecorations = false,
  onDecorationsChange,
}: CanvasProps) {
  const { design, content } = invitation;
  // A stored font id that no longer exists must not blank the invitation.
  const displayFont = FONTS[design.font] ?? FONTS.cormorant;
  const message = messageOverride ?? content.message;

  const style: CSSProperties = {
    ['--inv-paper' as string]: design.palette.paper,
    ['--inv-ink' as string]: design.palette.ink,
    ['--inv-muted' as string]: design.palette.muted,
    ['--inv-line' as string]: design.palette.line,
    ['--inv-accent' as string]: design.palette.accent,
    ['--inv-surface' as string]: design.palette.surface,
    ['--inv-display' as string]: displayFont.family,
    ['--inv-body' as string]: "'Inter', system-ui, sans-serif",
  };

  const layout = layoutMeta(design.layout).id;
  // The recipe is keyed by the template id; a stale/unknown layout still gets
  // a deterministic recipe rather than leaking another template's identity.
  const recipe: TemplateRecipe =
    recipeForTemplateId(invitation.templateId, layout) ??
    recipeForTemplateId('custom', layout)!;
  const LayoutComponent =
    (LAYOUT_COMPONENTS as Record<string, (typeof LAYOUT_COMPONENTS)['classic-frame'] | undefined>)[
      layout
    ] ?? null;

  const custom = design.custom ?? {};
  const drKey = darkRomanceKeyOf(invitation.templateId);
  const hpKey = handPaintedKeyOf(invitation.templateId);
  const ueKey = unusualShapeKeyOf(invitation.templateId);
  const hzKey = heritageKeyOf(invitation.templateId);
  const ryKey = royalKeyOf(invitation.templateId);
  const pfKey = pressedFlowerKeyOf(invitation.templateId);
  const wxKey = waxSealKeyOf(invitation.templateId);
  const lpKey = packagingKeyOf(invitation.templateId);
  const canvasRef = useRef<HTMLDivElement>(null);
  const decorations = custom.decorations ?? [];

  const updateDecorationPosition = (id: string, x: number, y: number) => {
    if (!onDecorationsChange) return;
    onDecorationsChange(
      decorations.map((item) => (item.id === id ? { ...item, x, y } : item)),
    );
  };

  const beginDrag = (item: DecorationItem, event: React.PointerEvent<HTMLDivElement>) => {
    if (!editableDecorations || item.locked || !canvasRef.current) return;
    event.preventDefault();
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const move = (pointer: PointerEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.min(100, Math.max(0, ((pointer.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((pointer.clientY - rect.top) / rect.height) * 100));
      updateDecorationPosition(item.id, Number(x.toFixed(1)), Number(y.toFixed(1)));
    };
    const up = () => {
      target.releasePointerCapture(event.pointerId);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const DECOR_GLYPH: Record<DecorationItem['kind'], string> = {
    flower: '✿',
    leaf: '🍃',
    star: '✦',
    heart: '♥',
    ring: '◯',
    butterfly: '🦋',
  };

  return (
    <div
      ref={canvasRef}
      className={[
        'inv',
        `inv--${layout}`,
        `inv--variant-${recipe.variant}`,
        `inv--tp-${recipe.typography}`,
        `inv--ph-${recipe.photoPlacement}`,
        `inv--orn-${recipe.ornament}`,
        `inv--pattern-${recipe.pattern}`,
        drKey ? 'inv--dr' : '',
        drKey ? `inv--dr-${drKey}` : '',
        hpKey ? 'inv--hp' : '',
        hpKey ? `inv--hp-${hpKey}` : '',
        ueKey ? 'inv--ue' : '',
        ueKey ? `inv--ue-${ueKey}` : '',
        hzKey ? 'inv--hz' : '',
        hzKey ? `inv--hz-${hzKey}` : '',
        ryKey ? 'inv--ry' : '',
        ryKey ? `inv--ry-${ryKey}` : '',
        pfKey ? 'inv--pf' : '',
        pfKey ? `inv--pf-${pfKey}` : '',
        wxKey ? 'inv--wx' : '',
        wxKey ? `inv--wx-${wxKey}` : '',
        lpKey ? 'inv--lp' : '',
        lpKey ? `inv--lp-${lpKey}` : '',
        design.palette.dark ? 'is-dark' : '',
        `inv--type-${custom.textScale ?? 'base'}`,
        `inv--align-${custom.align ?? 'template'}`,
        `inv--border-${custom.border ?? 'template'}`,
        `inv--photo-${custom.imagePosition ?? 'center'}`,
        custom.motion === 'none' ? 'inv--still' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-layout={layout}
      data-template={invitation.templateId}
      data-component={recipe.component}
      data-variant={recipe.variant}
      data-type={recipe.typography}
      data-photo={recipe.photoPlacement}
      data-ornament={recipe.ornament}
      data-pattern={recipe.pattern}
      data-dr={drKey}
      data-hp={hpKey}
      data-ue={ueKey}
      data-hz={hzKey}
      data-ry={ryKey}
      data-pf={pfKey}
      data-wx={wxKey}
      data-lp={lpKey}
      data-name-size={nameSize(content.firstName, content.secondName)}
      onClick={
        onPick
          ? (event) => {
              const node = (event.target as HTMLElement).closest('[data-field]');
              const field = node?.getAttribute('data-field');
              if (field) onPick(field);
            }
          : undefined
      }
      style={{
        ...style,
        ...(custom.titleOffset ? { ['--inv-title-offset' as string]: `${custom.titleOffset}%` } : {}),
      }}
    >
      {custom.backgroundMode === 'color' && custom.backgroundColor ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: custom.backgroundColor,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {custom.backgroundMode === 'image' && custom.backgroundImage ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${custom.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <div className="inv-layout">
        {drKey ? (
          <DarkRomanceComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : hpKey ? (
          <HandPaintedComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : ueKey ? (
          <UnusualShapeComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : hzKey ? (
          <HeritageComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : ryKey ? (
          <RoyalComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : pfKey ? (
          <PressedFlowersComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : wxKey ? (
          <WaxSealComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : lpKey ? (
          <LuxuryPackagingComposition
            invitation={invitation}
            message={message}
            qrSrc={qrSrc}
            recipe={recipe}
          />
        ) : LayoutComponent ? (
          <LayoutComponent invitation={invitation} message={message} qrSrc={qrSrc} recipe={recipe} />
        ) : (
          <div className="inv-unsupported" role="note">
            <span className="inv-eyebrow">Shablon</span>
            <strong>{content.eventTitle || 'Taklifnoma'}</strong>
            <span className="inv-footnote">Bu kompozitsiya topilmadi.</span>
          </div>
        )}
      </div>

      {drKey || hpKey || ueKey || hzKey || ryKey || pfKey || wxKey || lpKey ? null : (
        <>
          <RecipePhotoCameo invitation={invitation} recipe={recipe} />
          <RecipePattern recipe={recipe} color={design.palette.accent} />
          <RecipeOrnament recipe={recipe} visible={design.ornament !== false} />
        </>
      )}

      <div
        aria-hidden={!editableDecorations}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: editableDecorations ? 'auto' : 'none',
          zIndex: 40,
        }}
      >
        {decorations.map((item) => (
          <div
            key={item.id}
            onPointerDown={(event) => beginDrag(item, event)}
            style={{
              position: 'absolute',
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-50%, -50%) scale(${item.scale}) rotate(${item.rotation}deg)`,
              zIndex: item.zIndex,
              cursor: editableDecorations && !item.locked ? 'grab' : 'default',
              userSelect: 'none',
              fontSize: 26,
              lineHeight: 1,
            }}
          >
            {DECOR_GLYPH[item.kind]}
          </div>
        ))}
      </div>
    </div>
  );
}
