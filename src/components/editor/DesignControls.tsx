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

const TEXT_SCALE: { id: TextScale; label: string }[] = [
  { id: 'compact', label: 'Kichik' },
  { id: 'base', label: 'Asl' },
  { id: 'large', label: 'Katta' },
];

const ALIGN: { id: TextAlignChoice; label: string }[] = [
  { id: 'template', label: 'Shablon' },
  { id: 'center', label: 'Markaz' },
  { id: 'left', label: 'Chap' },
];

const SPACING: { id: SpacingScale; label: string }[] = [
  { id: 'tight', label: 'Zich' },
  { id: 'cozy', label: 'O‘rta' },
  { id: 'airy', label: 'Keng' },
];

const BORDER: { id: BorderStyleChoice; label: string }[] = [
  { id: 'template', label: 'Shablon' },
  { id: 'none', label: 'Yo‘q' },
  { id: 'hairline', label: 'Ingichka' },
  { id: 'double', label: 'Ikki' },
];

const PHOTO: { id: ImagePosition; label: string }[] = [
  { id: 'top', label: 'Tepa' },
  { id: 'center', label: 'O‘rta' },
  { id: 'bottom', label: 'Past' },
];

const MOTION: { id: MotionLevel; label: string }[] = [
  { id: 'full', label: 'To‘liq' },
  { id: 'subtle', label: 'Yengil' },
  { id: 'none', label: 'Yo‘q' },
];

/**
 * Bounded styling controls shared by the quick panel and the design tab.
 * Every value comes from a short named list, so the template keeps its
 * identity while the host still gets real control.
 */
export function DesignControls({ design, onChange, compact = false }: DesignControlsProps) {
  const groupClass = compact ? 'editor__inspect-group' : 'design-control';
  const custom = design.custom ?? {};

  return (
    <div className={compact ? 'design-controls design-controls--compact' : 'design-controls'}>
      <Choice
        label="Matn o‘lchami"
        value={custom.textScale ?? 'base'}
        options={TEXT_SCALE}
        onSelect={(textScale) => onChange({ textScale })}
        groupClass={groupClass}
      />
      <Choice
        label="Tekislash"
        value={custom.align ?? 'template'}
        options={ALIGN}
        onSelect={(align) => onChange({ align })}
        groupClass={groupClass}
      />
      <Choice
        label="Bo‘lim oralig‘i"
        value={custom.spacing ?? 'cozy'}
        options={SPACING}
        onSelect={(spacing) => onChange({ spacing })}
        groupClass={groupClass}
      />
      <Choice
        label="Ramka"
        value={custom.border ?? 'template'}
        options={BORDER}
        onSelect={(border) => onChange({ border })}
        groupClass={groupClass}
      />
      <Choice
        label="Surat joyi"
        value={custom.imagePosition ?? 'center'}
        options={PHOTO}
        onSelect={(imagePosition) => onChange({ imagePosition })}
        groupClass={groupClass}
      />
      <Choice
        label="Animatsiya"
        value={custom.motion ?? 'full'}
        options={MOTION}
        onSelect={(motion) => onChange({ motion })}
        groupClass={groupClass}
      />

      <div className={groupClass}>
        <span className="field__label">Ochilish tajribasi</span>
        <div className="select-wrap">
          <select
            className="select"
            value={custom.opening ?? 'auto'}
            onChange={(event) =>
              onChange({ opening: event.target.value as NonNullable<DesignCustomization['opening']> })
            }
            aria-label="Ochilish tajribasi"
          >
            {OPENING_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={custom.countdown !== false}
          onChange={(event) => onChange({ countdown: event.target.checked })}
        />
        Sanoq taymeri ko‘rinsin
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
        Barcha sozlamani shablon holatiga qaytarish
      </button>
    </div>
  );
}
