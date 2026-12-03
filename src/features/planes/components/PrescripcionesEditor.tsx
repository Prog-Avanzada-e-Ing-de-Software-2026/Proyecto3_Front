import type { FieldArrayWithId } from 'react-hook-form';
import { useFormContext } from 'react-hook-form';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import type { PlanFormValues } from '../schemas/plan.schema';

interface PrescripcionesEditorProps {
  fields: readonly FieldArrayWithId<
    PlanFormValues,
    'prescripcionesSemanales',
    'key'
  >[];
}

export function PrescripcionesEditor({ fields }: PrescripcionesEditorProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<PlanFormValues>();

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">Prescripción semanal</h2>
      <p className="text-sm text-muted">
        Una fila por semana del plan. Todos los ejercicios comparten la
        progresión.
      </p>
      <FieldError>{errors.prescripcionesSemanales?.root?.message}</FieldError>

      {fields.map((field, indice) => {
        const errores = errors.prescripcionesSemanales?.[indice];
        return (
          <fieldset
            key={field.key}
            className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <legend className="px-1 font-semibold">Semana {indice + 1}</legend>
            <Field data-invalid={Boolean(errores?.series)}>
              <FieldLabel htmlFor={`semana-${indice}-series`}>
                Series
              </FieldLabel>
              <Input
                id={`semana-${indice}-series`}
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                aria-invalid={Boolean(errores?.series)}
                aria-describedby={
                  errores?.series ? `semana-${indice}-series-error` : undefined
                }
                {...register(`prescripcionesSemanales.${indice}.series`, {
                  valueAsNumber: true,
                })}
              />
              <FieldError id={`semana-${indice}-series-error`}>
                {errores?.series?.message}
              </FieldError>
            </Field>

            <Field data-invalid={Boolean(errores?.cantidadObjetivo)}>
              <FieldLabel htmlFor={`semana-${indice}-objetivo`}>
                Cantidad objetivo
              </FieldLabel>
              <Input
                id={`semana-${indice}-objetivo`}
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                aria-invalid={Boolean(errores?.cantidadObjetivo)}
                aria-describedby={
                  errores?.cantidadObjetivo
                    ? `semana-${indice}-objetivo-error`
                    : undefined
                }
                {...register(
                  `prescripcionesSemanales.${indice}.cantidadObjetivo`,
                  { valueAsNumber: true },
                )}
              />
              <FieldError id={`semana-${indice}-objetivo-error`}>
                {errores?.cantidadObjetivo?.message}
              </FieldError>
            </Field>

            <Field data-invalid={Boolean(errores?.rir)}>
              <FieldLabel htmlFor={`semana-${indice}-rir`}>RIR</FieldLabel>
              <Input
                id={`semana-${indice}-rir`}
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                aria-invalid={Boolean(errores?.rir)}
                aria-describedby={
                  errores?.rir ? `semana-${indice}-rir-error` : undefined
                }
                {...register(`prescripcionesSemanales.${indice}.rir`, {
                  valueAsNumber: true,
                })}
              />
              <FieldError id={`semana-${indice}-rir-error`}>
                {errores?.rir?.message}
              </FieldError>
            </Field>

            <Field data-invalid={Boolean(errores?.segundosDeDescanso)}>
              <FieldLabel htmlFor={`semana-${indice}-descanso`}>
                Descanso (segundos)
              </FieldLabel>
              <Input
                id={`semana-${indice}-descanso`}
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                aria-invalid={Boolean(errores?.segundosDeDescanso)}
                aria-describedby={
                  errores?.segundosDeDescanso
                    ? `semana-${indice}-descanso-error`
                    : undefined
                }
                {...register(
                  `prescripcionesSemanales.${indice}.segundosDeDescanso`,
                  { valueAsNumber: true },
                )}
              />
              <FieldError id={`semana-${indice}-descanso-error`}>
                {errores?.segundosDeDescanso?.message}
              </FieldError>
            </Field>
          </fieldset>
        );
      })}
    </section>
  );
}
