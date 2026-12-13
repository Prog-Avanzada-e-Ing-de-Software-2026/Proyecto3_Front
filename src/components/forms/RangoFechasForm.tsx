import { ListFilter } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import {
  rangoFechasSchema,
  rangoFechasRequeridoSchema,
} from '../../lib/rango-fechas.schema';
import type {
  RangoFechas,
  RangoFechasFields,
} from '../../lib/rango-fechas.schema';
import { Button } from '../ui/Button';
import { Field, FieldError, FieldLabel } from '../ui/forms/Field';
import { FechaInput } from './FechaInput';

const fields = [
  { name: 'fechaDesde', label: 'Desde' },
  { name: 'fechaHasta', label: 'Hasta' },
] as const;

export function RangoFechasForm({
  onApply,
  initialRequiredRange,
}: {
  onApply: (rango: RangoFechas) => void;
  initialRequiredRange?: Required<RangoFechas>;
}) {
  const formId = useId();
  const {
    register,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<RangoFechasFields>({
    resolver: zodResolver(
      initialRequiredRange ? rangoFechasRequeridoSchema : rangoFechasSchema,
    ),
    defaultValues: {
      fechaDesde:
        initialRequiredRange?.fechaDesde.split('-').reverse().join('/') ?? '',
      fechaHasta:
        initialRequiredRange?.fechaHasta.split('-').reverse().join('/') ?? '',
    },
  });

  function apply({ fechaDesde, fechaHasta }: RangoFechasFields) {
    const rango: RangoFechas = {};
    // Los campos representan días de calendario (YYYY-MM-DD), sin conversión horaria.
    if (fechaDesde) rango.fechaDesde = fechaDesde;
    if (fechaHasta) rango.fechaHasta = fechaHasta;
    onApply(rango);
  }

  return (
    <form
      className="grid gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-start"
      onSubmit={handleSubmit(apply)}
      noValidate
    >
      <p className="sr-only" id={`${formId}-formato`}>
        Formato: día, mes y año con barras.
      </p>
      {fields.map(({ name, label }) => {
        const id = `${formId}-${name}`;
        const error = errors[name];
        return (
          <Field key={name} data-invalid={Boolean(error)}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <FechaInput
              id={id}
              calendarLabel={`Abrir calendario para ${label}`}
              getValue={() => getValues(name)}
              onPick={(fecha) =>
                setValue(name, fecha, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              aria-invalid={Boolean(error)}
              aria-required={Boolean(initialRequiredRange)}
              aria-describedby={
                error ? `${formId}-formato ${id}-error` : `${formId}-formato`
              }
              {...register(name)}
            />
            <FieldError id={`${id}-error`}>{error?.message}</FieldError>
          </Field>
        );
      })}
      <Button
        type="submit"
        variant="outline"
        className="justify-self-start min-[420px]:col-span-2 sm:mt-7"
      >
        <ListFilter aria-hidden="true" />
        Aplicar
      </Button>
    </form>
  );
}
