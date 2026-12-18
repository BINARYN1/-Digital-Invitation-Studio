import type {
  BorderStyleChoice,
  DesignCustomization,
  ImagePosition,
  InvitationDesign,
  MotionLevel,
  SpacingScale,
  TextAlignChoice,
  TextScale,
} from '../../lib/types';
import { OPENING_OPTIONS } from '../../lib/openings';
import { useLanguage } from '../../lib/i18n';
import type { PageKey } from '../../lib/i18n-pages';

interface DesignControlsProps {
  design: InvitationDesign;
  onChange: (patch: DesignCustomization) => void;
  /** Compact mode is used in the narrow right-hand column. */
  compact?: boolean;
}

function Choice<T extends string>({
  label,
  value,
  options,
  onSelect,
  groupClass,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onSelect: (id: T) => void;
  groupClass: string;
}) {
  return (
    <div className={groupClass}>
      <span className="field__label">{label}</span>
      <div className="seg seg--choice" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={option.id === value ? 'is-active' : ''}
            aria-pressed={option.id === value}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const OPENING_KEYS: Record<string, PageKey> = {
  auto: 'edOpenAuto',
  book: 'edOpenBook',
  envelope: 'edOpenEnvelope',
  curtain: 'edOpenCurtain',
  floral: 'edOpenFloral',
  garden: 'edOpenGarden',
  plain: 'edOpenPlain',
};

/**
 * Bounded styling controls shared by the quick panel and the design tab.
 * Every value comes from a short named list, so the template keeps its
 * identity while the host still gets real control.
 */
export function DesignControls({ design, onChange, compact = false }: DesignControlsProps) {
  const { tr } = useLanguage();
  const groupClass = compact ? 'editor__inspect-group' : 'design-control';
  const custom = design.custom ?? {};

  const textScale: { id: TextScale; label: string }[] = [
    { id: 'compact', label: tr('edOptSmall') },
    { id: 'base', label: tr('edOptDefault') },
    { id: 'large', label: tr('edOptLarge') },
  ];
  const align: { id: TextAlignChoice; label: string }[] = [
    { id: 'template', label: tr('edOptTemplate') },
    { id: 'center', label: tr('edOptCenter') },
    { id: 'left', label: tr('edOptLeft') },
  ];
  const spacing: { id: SpacingScale; label: string }[] = [
    { id: 'tight', label: tr('edOptTight') },
    { id: 'cozy', label: tr('edOptMedium') },
    { id: 'airy', label: tr('edOptWide') },
  ];
  const border: { id: BorderStyleChoice; label: string }[] = [
    { id: 'template', label: tr('edOptTemplate') },
    { id: 'none', label: tr('edOptNone') },
    { id: 'hairline', label: tr('edOptThin') },
    { id: 'double', label: tr('edOptDouble') },
  ];
  const photo: { id: ImagePosition; label: string }[] = [
    { id: 'top', label: tr('edOptTop') },
    { id: 'center', label: tr('edOptCenter') },
    { id: 'bottom', label: tr('edOptBottom') },
  ];
  const motion: { id: MotionLevel; label: string }[] = [
    { id: 'full', label: tr('edOptFull') },
    { id: 'subtle', label: tr('edOptSubtle') },
    { id: 'none', label: tr('edOptNone') },
  ];

  return (
    <div className={compact ? 'design-controls design-controls--compact' : 'design-controls'}>
      <Choice
        label={tr('edDesignTextScale')}
        value={custom.textScale ?? 'base'}
        options={textScale}
        onSelect={(value) => onChange({ textScale: value })}
        groupClass={groupClass}
      />
      <Choice
        label={tr('edDesignAlign')}
        value={custom.align ?? 'template'}
        options={align}
        onSelect={(value) => onChange({ align: value })}
        groupClass={groupClass}
      />
      <Choice
        label={tr('edDesignSpacing')}
        value={custom.spacing ?? 'cozy'}
        options={spacing}
        onSelect={(value) => onChange({ spacing: value })}
        groupClass={groupClass}
      />
      <Choice
        label={tr('edDesignBorder')}
        value={custom.border ?? 'template'}
        options={border}
        onSelect={(value) => onChange({ border: value })}
        groupClass={groupClass}
      />
      <Choice
        label={tr('edDesignPhoto')}
        value={custom.imagePosition ?? 'center'}
        options={photo}
        onSelect={(value) => onChange({ imagePosition: value })}
        groupClass={groupClass}
      />
      <Choice
        label={tr('edDesignMotion')}
        value={custom.motion ?? 'full'}
        options={motion}
        onSelect={(value) => onChange({ motion: value })}
        groupClass={groupClass}
      />

      <div className={groupClass}>
        <span className="field__label">{tr('edDesignOpening')}</span>
        <div className="select-wrap">
          <select
            className="select"
            value={custom.opening ?? 'auto'}
            onChange={(event) =>
              onChange({ opening: event.target.value as NonNullable<DesignCustomization['opening']> })
            }
            aria-label={tr('edDesignOpening')}
          >
            {OPENING_OPTIONS.map((option) => {
              const key = OPENING_KEYS[option.id];
              return (
                <option key={option.id} value={option.id}>
                  {key ? tr(key) : option.label}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={custom.countdown !== false}
          onChange={(event) => onChange({ countdown: event.target.checked })}
        />
        {tr('edDesignCountdown')}
      </label>

      <button
        type="button"
        className="btn btn--ghost btn--sm"
        onClick={() =>
          onChange({
            textScale: 'base',
            align: 'template',
            spacing: 'cozy',
            border: 'template',
            imagePosition: 'center',
            motion: 'full',
            countdown: true,
            opening: 'auto',
          })
        }
      >
        {tr('edDesignReset')}
      </button>
    </div>
  );
}
