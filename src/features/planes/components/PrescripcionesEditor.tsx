import { useId } from 'react';
import type { FieldArrayWithId, UseFormRegisterReturn } from 'react-hook-form';
import { useFormContext } from 'react-hook-form';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { FieldError } from '../../../components/ui/forms/Field';
import type { PlanFormValues } from '../schemas/plan.schema';

interface PrescripcionesEditorProps {
  fields: readonly FieldArrayWithId<
    PlanFormValues,
    'prescripcionesSemanales',
    'key'
  >[];
}

interface CampoPrescripcionProps {
  id: string;
  label: string;
  ariaLabel: string;
  min: number;
  error?: string;
  registration: UseFormRegisterReturn;
}

function CampoPrescripcion({
  id,
  label,
  ariaLabel,
  min,
  error,
  registration,
}: CampoPrescripcionProps) {
  return (
    <div className="grid content-start gap-1">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <Input
        id={id}
        type="number"
        min={min}
        step={1}
        inputMode="numeric"
        aria-label={ariaLabel}
        aria-invalid={Boolean(error)}
        {...registration}
      />
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function PrescripcionesEditor({ fields }: PrescripcionesEditorProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<PlanFormValues>();
  const baseId = useId();

  return (
    <Card className="p-4">
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold">Prescripción semanal</h2>
        <p className="text-sm text-muted">Igual para todos los ejercicios.</p>
      </div>
      <FieldError>{errors.prescripcionesSemanales?.root?.message}</FieldError>

      <div className="grid gap-3">
        {fields.map((field, indice) => {
          const errores = errors.prescripcionesSemanales?.[indice];
          const prefijo = `${baseId}-${indice}`;

          return (
            <fieldset
              key={field.key}
              className="rounded-xl border border-line p-3"
            >
              <legend className="px-1 text-sm font-semibold">
                Semana {indice + 1}
              </legend>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <CampoPrescripcion
                  id={`${prefijo}-series`}
                  label="Series"
                  ariaLabel={`Series de la semana ${indice + 1}`}
                  min={1}
                  error={errores?.series?.message}
                  registration={register(
                    `prescripcionesSemanales.${indice}.series`,
                    { valueAsNumber: true },
                  )}
                />
                <CampoPrescripcion
                  id={`${prefijo}-cantidad`}
                  label="Cantidad"
                  ariaLabel={`Cantidad objetivo de la semana ${indice + 1}`}
                  min={1}
                  error={errores?.cantidadObjetivo?.message}
                  registration={register(
                    `prescripcionesSemanales.${indice}.cantidadObjetivo`,
                    { valueAsNumber: true },
                  )}
                />
                <CampoPrescripcion
                  id={`${prefijo}-rir`}
                  label="RIR"
                  ariaLabel={`RIR de la semana ${indice + 1}`}
                  min={0}
                  error={errores?.rir?.message}
                  registration={register(
                    `prescripcionesSemanales.${indice}.rir`,
                    { valueAsNumber: true },
                  )}
                />
                <CampoPrescripcion
                  id={`${prefijo}-descanso`}
                  label="Descanso (s)"
                  ariaLabel={`Descanso de la semana ${indice + 1}`}
                  min={0}
                  error={errores?.segundosDeDescanso?.message}
                  registration={register(
                    `prescripcionesSemanales.${indice}.segundosDeDescanso`,
                    { valueAsNumber: true },
                  )}
                />
              </div>
            </fieldset>
          );
        })}
      </div>
    </Card>
  );
}
