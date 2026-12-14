import { CalendarDays } from 'lucide-react';
import { useRef } from 'react';
import type { ComponentProps } from 'react';
import { fechaCalendarioSchema } from '../../lib/rango-fechas.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface FechaInputProps extends Omit<ComponentProps<typeof Input>, 'type'> {
  calendarLabel: string;
  getValue: () => string;
  onPick: (fecha: string) => void;
}

export function FechaInput({
  calendarLabel,
  getValue,
  onPick,
  ...inputProps
}: FechaInputProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const hasPicker =
    typeof globalThis.HTMLInputElement?.prototype.showPicker === 'function';

  function openCalendar() {
    const picker = pickerRef.current;
    if (!picker) return;

    const current = fechaCalendarioSchema.safeParse(getValue());
    picker.value = current.success ? current.data : '';
    picker.showPicker();
  }

  return (
    <div className="relative flex min-w-0 items-center gap-1.5">
      <Input type="text" placeholder="dd/mm/aaaa" {...inputProps} />
      {hasPicker && (
        <>
          <Button
            variant="outline"
            size="icon"
            aria-label={calendarLabel}
            onClick={openCalendar}
          >
            <CalendarDays aria-hidden="true" />
          </Button>
          {/* El campo visible fija el formato. Este input solo abre el calendario del navegador. */}
          <input
            ref={pickerRef}
            type="date"
            aria-hidden="true"
            tabIndex={-1}
            className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0"
            onChange={(event) =>
              onPick(event.currentTarget.value.split('-').reverse().join('/'))
            }
          />
        </>
      )}
    </div>
  );
}
