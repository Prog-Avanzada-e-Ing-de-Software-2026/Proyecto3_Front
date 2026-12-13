import { Plus, Trash2 } from 'lucide-react';
import { useId, useRef } from 'react';
import { useFieldArray, useFormContext, useFormState } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { FieldError } from '../../../components/ui/forms/Field';
import type { RegistroEntrenamientoInput } from '../schemas/registro-entrenamiento.schema';

export function SeriesEntrenamientoFields({
  index,
  unidad,
}: {
  index: number;
  unidad?: string;
}) {
  const id = useId();
  // React guarda el botón «Agregar serie» en current para enfocar ese botón
  // antes de quitar la fila que tenía el foco.
  const addButton = useRef<HTMLButtonElement>(null);
  const { control, register } = useFormContext<RegistroEntrenamientoInput>();
  const name = `ejercicios.${index}.series` as const;
  // fields contiene las filas que se muestran. append agrega una y remove la quita.
  const { fields, append, remove } = useFieldArray({ control, name });
  // Escuchamos cambios de validación relacionados con las series de este ejercicio.
  const { errors } = useFormState({ control, name });
  const seriesErrors = errors.ejercicios?.[index]?.series;
  const seriesError = seriesErrors?.root?.message ?? seriesErrors?.message;

  return (
    <div className="grid gap-2">
      {fields.map((field, serieIndex) => {
        const rowId = `${id}-${field.id}`;
        const { cantidad, peso } = seriesErrors?.[serieIndex] ?? {};
        return (
          <fieldset
            key={field.id}
            className="grid gap-2 rounded-lg border border-line p-2 sm:grid-cols-2"
          >
            <legend className="px-1 text-sm font-medium">
              Serie {serieIndex + 1}
            </legend>
            <div className="grid content-start gap-1">
              <label htmlFor={`${rowId}-cantidad`} className="text-sm">
                {unidad ? `Cantidad (${unidad})` : 'Cantidad'}
              </label>
              <Input
                id={`${rowId}-cantidad`}
                type="number"
                inputMode="numeric"
                step="1"
                aria-invalid={Boolean(cantidad)}
                aria-describedby={
                  cantidad ? `${rowId}-cantidad-error` : undefined
                }
                {...register(`${name}.${serieIndex}.cantidad`)}
              />
              <FieldError id={`${rowId}-cantidad-error`}>
                {cantidad?.message}
              </FieldError>
            </div>
            <div className="grid content-start gap-1">
              <label htmlFor={`${rowId}-peso`} className="text-sm">
                Peso (opcional)
              </label>
              <Input
                id={`${rowId}-peso`}
                type="number"
                inputMode="decimal"
                step="any"
                aria-invalid={Boolean(peso)}
                aria-describedby={peso ? `${rowId}-peso-error` : undefined}
                {...register(`${name}.${serieIndex}.peso`)}
              />
              <FieldError id={`${rowId}-peso-error`}>
                {peso?.message}
              </FieldError>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="justify-self-start"
              onClick={() => {
                addButton.current?.focus();
                remove(serieIndex);
              }}
            >
              <Trash2 aria-hidden="true" />
              Quitar serie {serieIndex + 1}
            </Button>
          </fieldset>
        );
      })}
      <FieldError tabIndex={-1}>{seriesError}</FieldError>
      <Button
        type="button"
        size="sm"
        variant="outline"
        ref={addButton}
        className="justify-self-start"
        onClick={() => append({ cantidad: '', peso: '' })}
      >
        <Plus aria-hidden="true" />
        Agregar serie
      </Button>
    </div>
  );
}
