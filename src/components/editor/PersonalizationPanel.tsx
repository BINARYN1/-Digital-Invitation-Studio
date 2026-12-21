import { useState } from 'react';
import type { DecorationItem, DesignCustomization, Invitation } from '../../lib/types';
import { getTemplate } from '../../lib/templates/catalog';
import { useStudio } from '../../state/StudioContext';
import { useLanguage } from '../../lib/i18n';
import { Icon } from '../Icon';

const DECOR_KINDS = [
  { id: 'flower', label: 'decorFlower' },
  { id: 'leaf', label: 'decorLeaf' },
  { id: 'star', label: 'decorStar' },
  { id: 'heart', label: 'decorHeart' },
  { id: 'ring', label: 'decorRing' },
  { id: 'butterfly', label: 'decorButterfly' },
] as const;

const DECOR_LABEL = Object.fromEntries(
  DECOR_KINDS.map((kind) => [kind.id, kind.label]),
) as Record<DecorationItem['kind'], (typeof DECOR_KINDS)[number]['label']>;

interface Props {
  invitation: Invitation;
  onChange: (patch: DesignCustomization) => void;
  onReset: () => void;
}

export function PersonalizationPanel({ invitation, onChange, onReset }: Props) {
  const { tr } = useLanguage();
  const { addCustomTemplate } = useStudio();
  const custom = invitation.design.custom ?? {};
  const decorations = custom.decorations ?? [];
  const [name, setName] = useState(invitation.title);

  const patchDecorations = (next: DecorationItem[]) => onChange({ decorations: next });

  const addDecoration = (kind: DecorationItem['kind']) => {
    const item: DecorationItem = {
      id: `decor_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind,
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
      locked: false,
      zIndex: decorations.length + 1,
    };
    patchDecorations([...decorations, item]);
  };

  const updateDecoration = (id: string, patch: Partial<DecorationItem>) => {
    patchDecorations(decorations.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeDecoration = (id: string) => {
    patchDecorations(decorations.filter((item) => item.id !== id));
  };

  const moveLayer = (id: string, direction: -1 | 1) => {
    const sorted = [...decorations].sort((a, b) => a.zIndex - b.zIndex);
    const index = sorted.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= sorted.length) return;
    const next = sorted.map((item, i) => {
      if (i === index) return { ...item, zIndex: sorted[target].zIndex };
      if (i === target) return { ...item, zIndex: sorted[index].zIndex };
      return item;
    });
    patchDecorations(next);
  };

  const saveAsTemplate = () => {
    const template = getTemplate(invitation.templateId);
    const customTemplate = {
      id: `custom_${Date.now()}`,
      name: name.trim() || invitation.title || tr('persDefaultName'),
      category: template?.category ?? 'boshqa',
      layout: invitation.design.layout,
      palette: invitation.design.palette,
      font: invitation.design.font,
      photo: 'cover' as const,
      description: tr('persDefaultDesc'),
      traits: ['custom', 'personalized'],
      threeD: invitation.threeD,
      style: template?.style,
      featured: false,
      createdAt: new Date().toISOString(),
    };
    addCustomTemplate(customTemplate);
  };

  const focalX = custom.imageFocalX ?? 0;
  const focalY = custom.imageFocalY ?? 0;
  const imageZoom = custom.imageZoom ?? 1;

  return (
    <div className="personalization-panel">
      <div className="personalization-panel__group">
        <span className="field__label">{tr('persBg')}</span>
        <div className="seg seg--choice" role="group" aria-label={tr('persBg')}>
          {(['template', 'color', 'image'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={custom.backgroundMode === mode || (!custom.backgroundMode && mode === 'template') ? 'is-active' : ''}
              onClick={() => onChange({ backgroundMode: mode })}
            >
              {tr(mode === 'template' ? 'persBgTemplate' : mode === 'color' ? 'persBgColor' : 'persBgImage')}
            </button>
          ))}
        </div>
        {custom.backgroundMode === 'color' ? (
          <input
            type="color"
            className="input"
            value={custom.backgroundColor ?? invitation.design.palette.paper}
            onChange={(event) => onChange({ backgroundColor: event.target.value })}
          />
        ) : null}
        {custom.backgroundMode === 'image' ? (
          <input
            className="input"
            placeholder="https://..."
            value={custom.backgroundImage ?? ''}
            onChange={(event) => onChange({ backgroundImage: event.target.value })}
          />
        ) : null}
      </div>

      <div className="personalization-panel__group">
        <span className="field__label">{tr('persTitlePos')}</span>
        <input
          type="range"
          min={-12}
          max={12}
          step={1}
          value={custom.titleOffset ?? 0}
          onChange={(event) => onChange({ titleOffset: Number(event.target.value) })}
        />
        <span className="field__hint">{custom.titleOffset ?? 0}%</span>
      </div>

      <div className="personalization-panel__group">
        <span className="field__label">{tr('persFocus')}</span>
        <label className="field__hint">{tr('persHorizontal')}</label>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.05}
          value={focalX}
          onChange={(event) => onChange({ imageFocalX: Number(event.target.value) })}
        />
        <label className="field__hint">{tr('persVertical')}</label>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.05}
          value={focalY}
          onChange={(event) => onChange({ imageFocalY: Number(event.target.value) })}
        />
        <label className="field__hint">{tr('persScale')}</label>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={imageZoom}
          onChange={(event) => onChange({ imageZoom: Number(event.target.value) })}
        />
      </div>

      <div className="personalization-panel__group">
        <span className="field__label">{tr('persDecor')}</span>
        <div className="button-row">
          {DECOR_KINDS.map((kind) => (
            <button
              key={kind.id}
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => addDecoration(kind.id)}
            >
              <Icon name="plus" size={12} /> {tr(kind.label)}
            </button>
          ))}
        </div>
        <p className="field__hint">{tr('persDecorHint')}</p>
        <ul className="personalization-decor-list">
          {decorations
            .slice()
            .sort((a, b) => a.zIndex - b.zIndex)
            .map((item) => (
              <li key={item.id}>
                <span>{tr(DECOR_LABEL[item.kind])}</span>
                <div className="button-row">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => updateDecoration(item.id, { locked: !item.locked })}
                    aria-label={tr(item.locked ? 'persUnlock' : 'persLock')}
                  >
                    <Icon name="lock" size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => moveLayer(item.id, 1)}
                    aria-label={tr('persLayerUp')}
                  >
                    <span aria-hidden="true">↑</span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => moveLayer(item.id, -1)}
                    aria-label={tr('persLayerDown')}
                  >
                    <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeDecoration(item.id)}
                    aria-label={tr('persRemove')}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
                <div className="grid-2">
                  <label className="field__hint">
                    {tr('persScale')}
                    <input
                      type="range"
                      min={0.4}
                      max={2.4}
                      step={0.05}
                      value={item.scale}
                      onChange={(event) => updateDecoration(item.id, { scale: Number(event.target.value) })}
                    />
                  </label>
                  <label className="field__hint">
                    {tr('persAngle')}
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={item.rotation}
                      onChange={(event) => updateDecoration(item.id, { rotation: Number(event.target.value) })}
                    />
                  </label>
                </div>
              </li>
            ))}
        </ul>
      </div>

      <div className="personalization-panel__group">
        <span className="field__label">{tr('persSaveAs')}</span>
        <input
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={tr('persName')}
        />
        <button type="button" className="btn btn--secondary btn--sm" onClick={saveAsTemplate}>
          {tr('commonSave')}
        </button>
      </div>

      <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
        {tr('edDesignReset')} {tr('persResetNote')}
      </button>
    </div>
  );
}
