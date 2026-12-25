import { useLingui } from '@lingui/react';
import { useId } from 'react';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import type { Options } from '@/lib/garden';
import type {
  ChoiceField,
  Field,
  RangeField,
  SwitchField,
} from '@/lib/option-fields';

type Props<Kind extends Field> = {
  field: Kind;
  options: Options;
  onPreview: (options: Options) => void;
  onChange: (options: Options) => void;
};

const ROW = 'flex min-h-13 items-center justify-between gap-4';
const CONTROL = 'w-[55%] max-w-60 shrink-0';

export function OptionRow({ field, ...rest }: Props<Field>) {
  if (field.kind === 'choice') return <ChoiceRow field={field} {...rest} />;
  if (field.kind === 'range') return <RangeRow field={field} {...rest} />;
  return <SwitchRow field={field} {...rest} />;
}

function ChoiceRow({ field, options, onChange }: Props<ChoiceField>) {
  const { i18n } = useLingui();
  const id = useId();
  // On a phone, a select too wide for the row goes below its label, so no choice is cut.
  return (
    <div className={`${ROW} max-sm:flex-wrap max-sm:gap-y-1 max-sm:py-1`}>
      <label htmlFor={id}>{i18n._(field.label)}</label>
      <div className={`${CONTROL} max-sm:min-w-max`}>
        <NativeSelect
          id={id}
          value={options[field.key]}
          onChange={({ target: { value } }) =>
            onChange({
              ...options,
              [field.key]: field.key === 'px' ? Number(value) : value,
            })
          }
        >
          {field.choices.map(([value, name]) => (
            <NativeSelectOption key={value} value={value}>
              {typeof name === 'string' ? name : i18n._(name)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}

function RangeRow({ field, options, onPreview, onChange }: Props<RangeField>) {
  const { i18n } = useLingui();
  const id = useId();
  const value = options[field.key];
  const shown = field.percent
    ? i18n.number(value / 100, { style: 'percent' })
    : i18n.number(value);
  return (
    <div className={ROW}>
      <span id={id}>{i18n._(field.label)}</span>
      <div className={`${CONTROL} flex items-center gap-3`}>
        <Slider
          aria-labelledby={id}
          aria-valuetext={shown}
          min={field.min}
          max={field.max}
          step={field.step}
          value={[value]}
          onValueChange={([next]) =>
            onPreview({ ...options, [field.key]: next })
          }
          onValueCommit={([next]) =>
            onChange({ ...options, [field.key]: next })
          }
        />
        <span
          aria-hidden="true"
          className="w-12 shrink-0 text-right text-muted-foreground tabular-nums"
        >
          {shown}
        </span>
      </div>
    </div>
  );
}

function SwitchRow({ field, options, onChange }: Props<SwitchField>) {
  const { i18n } = useLingui();
  const id = useId();
  return (
    <label htmlFor={id} className={`${ROW} cursor-pointer`}>
      {i18n._(field.label)}
      <Switch
        id={id}
        checked={options[field.key]}
        onCheckedChange={(on) => onChange({ ...options, [field.key]: on })}
      />
    </label>
  );
}
