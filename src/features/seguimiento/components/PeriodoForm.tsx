import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { rangoFechasRequeridoSchema } from '../../../lib/rango-fechas.schema';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { formatDiaCalendarioArgentina } from '../../../lib/formatFechaArgentina';
import { FechaInput } from '../../../components/forms/FechaInput';
import { Button } from '../../../components/ui/Button';
import type { PeriodoSeguimiento } from '../types';

export function PeriodoForm({
  periodo,
  onChange,
}: {
  periodo: PeriodoSeguimiento;
  onChange: (periodo: PeriodoSeguimiento) => void;
}) {
  const id = useId();
  const [desde, setDesde] = useState(() =>
    formatDiaCalendarioArgentina(periodo.fechaDesde),
  );
  const [hasta, setHasta] = useState(() =>
    formatDiaCalendarioArgentina(periodo.fechaHasta),
  );
  const [errorDesde, setErrorDesde] = useState('');
  const [errorHasta, setErrorHasta] = useState('');
  function aplicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rango = rangoFechasRequeridoSchema.safeParse({
      fechaDesde: desde,
      fechaHasta: hasta,
    });
    if (!rango.success) {
      setErrorDesde(
        rango.error.issues.find((issue) => issue.path[0] === 'fechaDesde')
          ?.message ?? '',
      );
      setErrorHasta(
        rango.error.issues.find((issue) => issue.path[0] === 'fechaHasta')
          ?.message ?? '',
      );
      return;
    }
    setErrorDesde('');
    setErrorHasta('');
    onChange({
      ...periodo,
      fechaDesde: rango.data.fechaDesde,
      fechaHasta: rango.data.fechaHasta,
    });
  }
  return (
    <div className="flex flex-wrap items-start gap-4">
      <form
        className="grid gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-start"
        onSubmit={aplicar}
        noValidate
      >
        {(
          [
            {
              name: 'fechaDesde',
              label: 'Desde',
              value: desde,
              set: setDesde,
              error: errorDesde,
            },
            {
              name: 'fechaHasta',
              label: 'Hasta',
              value: hasta,
              set: setHasta,
              error: errorHasta,
            },
          ] as const
        ).map((campo) => (
          <Field key={campo.name} data-invalid={Boolean(campo.error)}>
            <FieldLabel htmlFor={id + campo.name}>{campo.label}</FieldLabel>
            <FechaInput
              id={id + campo.name}
              calendarLabel={'Abrir calendario para ' + campo.label}
              getValue={() => campo.value}
              onPick={campo.set}
              value={campo.value}
              onChange={(event) => campo.set(event.target.value)}
              aria-invalid={Boolean(campo.error)}
              aria-required="true"
              aria-describedby={id + campo.name + '-error'}
            />
            <FieldError id={id + campo.name + '-error'}>
              {campo.error}
            </FieldError>
          </Field>
        ))}
        <Button
          type="submit"
          variant="outline"
          className="justify-self-start min-[420px]:col-span-2 sm:mt-7"
        >
          Aplicar
        </Button>
      </form>
      <label className="grid gap-2 text-sm font-medium">
        Agrupar por
        <select
          className="min-h-11 rounded-xl border border-line bg-surface px-3"
          value={periodo.agruparPor}
          onChange={(e) =>
            onChange({
              ...periodo,
              agruparPor: e.target.value as PeriodoSeguimiento['agruparPor'],
            })
          }
        >
          <option value="ninguno">Sin agrupar</option>
          <option value="semana">Semana</option>
          <option value="mes">Mes</option>
        </select>
      </label>
    </div>
  );
}

export function getPeriodoSeguimientoInicial(
  meses: 1 | 6,
  hoy = new Date(),
): PeriodoSeguimiento {
  const fechaHasta = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(hoy);
  const [year, month, day] = fechaHasta.split('-').map(Number);
  const fechaDesde = new Date(Date.UTC(year, month - meses, 0));
  fechaDesde.setUTCDate(Math.min(day, fechaDesde.getUTCDate()));
  return {
    fechaDesde: fechaDesde.toISOString().slice(0, 10),
    fechaHasta,
    agruparPor: 'ninguno',
  };
}
