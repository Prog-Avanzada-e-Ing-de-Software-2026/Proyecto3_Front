import type { FieldArrayWithId } from 'react-hook-form';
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

export function PrescripcionesEditor({ fields }: PrescripcionesEditorProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<PlanFormValues>();

  return (
    <Card className="p-4">
      <h2 className="text-lg font-semibold">Prescripción semanal</h2>
      <p className="text-sm text-muted">Igual para todos los ejercicios.</p>
      <FieldError>{errors.prescripcionesSemanales?.root?.message}</FieldError>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-xs text-muted uppercase">
              <th scope="col" className="px-2 py-2 text-start font-medium">
                Sem
              </th>
              <th scope="col" className="px-2 py-2 text-start font-medium">
                Series
              </th>
              <th scope="col" className="px-2 py-2 text-start font-medium">
                Cant.
              </th>
              <th scope="col" className="px-2 py-2 text-start font-medium">
                RIR
              </th>
              <th scope="col" className="px-2 py-2 text-start font-medium">
                Descanso (s)
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, indice) => {
              const errores = errors.prescripcionesSemanales?.[indice];
              return (
                <tr key={field.key}>
                  <th scope="row" className="px-2 py-2 text-start font-medium">
                    Sem {indice + 1}
                  </th>
                  <td className="px-1 py-1 align-top">
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      aria-label={`Series de la semana ${indice + 1}`}
                      aria-invalid={Boolean(errores?.series)}
                      {...register(`prescripcionesSemanales.${indice}.series`, {
                        valueAsNumber: true,
                      })}
                    />
                    <FieldError>{errores?.series?.message}</FieldError>
                  </td>
                  <td className="px-1 py-1 align-top">
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      aria-label={`Cantidad objetivo de la semana ${indice + 1}`}
                      aria-invalid={Boolean(errores?.cantidadObjetivo)}
                      {...register(
                        `prescripcionesSemanales.${indice}.cantidadObjetivo`,
                        { valueAsNumber: true },
                      )}
                    />
                    <FieldError>
                      {errores?.cantidadObjetivo?.message}
                    </FieldError>
                  </td>
                  <td className="px-1 py-1 align-top">
                    <Input
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      aria-label={`RIR de la semana ${indice + 1}`}
                      aria-invalid={Boolean(errores?.rir)}
                      {...register(`prescripcionesSemanales.${indice}.rir`, {
                        valueAsNumber: true,
                      })}
                    />
                    <FieldError>{errores?.rir?.message}</FieldError>
                  </td>
                  <td className="px-1 py-1 align-top">
                    <Input
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      aria-label={`Descanso de la semana ${indice + 1}`}
                      aria-invalid={Boolean(errores?.segundosDeDescanso)}
                      {...register(
                        `prescripcionesSemanales.${indice}.segundosDeDescanso`,
                        { valueAsNumber: true },
                      )}
                    />
                    <FieldError>
                      {errores?.segundosDeDescanso?.message}
                    </FieldError>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
