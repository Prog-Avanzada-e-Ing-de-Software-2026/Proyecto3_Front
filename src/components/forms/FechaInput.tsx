import { useRef } from 'react';
import type { ComponentProps } from 'react';
import { fechaCalendarioSchema } from '../../lib/rango-fechas.schema';
import { Input } from '../ui/Input';

interface FechaInputProps extends Omit<ComponentProps<typeof Input>, 'type'> {
  getValue: () => string;
  onPick: (fecha: string) => void;
}

export function FechaInput({
  getValue,
  onPick,
  min,
  max,
  disabled,
  readOnly,
  onClick,
  ...inputProps
}: FechaInputProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const hasPicker =
    typeof globalThis.HTMLInputElement?.prototype.showPicker === 'function';
  const calendarDisabled = Boolean(disabled || readOnly);

  function openCalendar() {
    const picker = pickerRef.current;
    if (!picker) return;

    const current = fechaCalendarioSchema.safeParse(getValue());
    picker.value = current.success ? current.data : '';
    picker.showPicker();
  }

  return (
    <div className="relative flex min-w-0 items-center">
      <Input
        type="text"
        placeholder="dd/mm/aaaa"
        min={min}
        max={max}
        disabled={disabled}
        readOnly={readOnly}
        {...inputProps}
        onClick={(event) => {
          onClick?.(event);
          if (!calendarDisabled) openCalendar();
        }}
      />
      {hasPicker && (
        /* El campo visible fija el formato. Este input solo abre el calendario del navegador. */
        <input
          ref={pickerRef}
          type="date"
          aria-hidden="true"
          tabIndex={-1}
          min={min}
          max={max}
          disabled={calendarDisabled}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
          onChange={(event) =>
            onPick(event.currentTarget.value.split('-').reverse().join('/'))
          }
        />
      )}
    </div>
  );
}
