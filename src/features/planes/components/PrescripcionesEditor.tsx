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

interface CeldaPrescripcionProps {
  ariaLabel: string;
  min: number;
  error?: string;
  registration: UseFormRegisterReturn;
}

function CeldaPrescripcion({
  ariaLabel,
  min,
  error,
  registration,
}: CeldaPrescripcionProps) {
  return (
    <td className="px-1 py-1 align-top">
      <Input
        type="number"
        min={min}
        step={1}
        inputMode="numeric"
        aria-label={ariaLabel}
        aria-invalid={Boolean(error)}
        className="h-8 min-h-8 px-1.5 py-1 text-center text-sm"
        {...registration}
      />
      <FieldError className="mt-1 text-xs">{error}</FieldError>
    </td>
  );
}

export function PrescripcionesEditor({ fields }: PrescripcionesEditorProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<PlanFormValues>();

  return (
    <Card className="gap-2 p-3 xl:sticky xl:top-4">
      <div className="grid gap-0.5">
        <h2 className="text-base font-semibold">Prescripción semanal</h2>
        <p className="text-xs text-muted">Igual para todos los ejercicios.</p>
      </div>
      <FieldError>{errors.prescripcionesSemanales?.root?.message}</FieldError>

      <div className="max-h-[calc(100vh-260px)] overflow-auto rounded-xl border border-line">
        <table className="w-full table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-10" />
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-surface text-xs text-muted uppercase">
            <tr>
              <th
                scope="col"
                className="border-b border-line bg-surface px-2 py-2 text-start font-medium"
              >
                Sem
              </th>
              <th
                scope="col"
                className="border-b border-line bg-surface px-1.5 py-2 text-start font-medium"
              >
                Series
              </th>
              <th
                scope="col"
                className="border-b border-line bg-surface px-1.5 py-2 text-start font-medium"
              >
                Cantidad
              </th>
              <th
                scope="col"
                className="border-b border-line bg-surface px-1.5 py-2 text-start font-medium"
              >
                RIR
              </th>
              <th
                scope="col"
                className="border-b border-line bg-surface px-1.5 py-2 text-start font-medium"
              >
                Desc. (s)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {fields.map((field, indice) => {
              const errores = errors.prescripcionesSemanales?.[indice];

              return (
                <tr key={field.key}>
                  <th
                    scope="row"
                    className="px-2 py-1.5 text-start text-xs font-medium text-muted"
                  >
                    S{indice + 1}
                  </th>
                  <CeldaPrescripcion
                    ariaLabel={`Series de la semana ${indice + 1}`}
                    min={1}
                    error={errores?.series?.message}
                    registration={register(
                      `prescripcionesSemanales.${indice}.series`,
                      { valueAsNumber: true },
                    )}
                  />
                  <CeldaPrescripcion
                    ariaLabel={`Cantidad objetivo de la semana ${indice + 1}`}
                    min={1}
                    error={errores?.cantidadObjetivo?.message}
                    registration={register(
                      `prescripcionesSemanales.${indice}.cantidadObjetivo`,
                      { valueAsNumber: true },
                    )}
                  />
                  <CeldaPrescripcion
                    ariaLabel={`RIR de la semana ${indice + 1}`}
                    min={0}
                    error={errores?.rir?.message}
                    registration={register(
                      `prescripcionesSemanales.${indice}.rir`,
                      { valueAsNumber: true },
                    )}
                  />
                  <CeldaPrescripcion
                    ariaLabel={`Descanso de la semana ${indice + 1}`}
                    min={0}
                    error={errores?.segundosDeDescanso?.message}
                    registration={register(
                      `prescripcionesSemanales.${indice}.segundosDeDescanso`,
                      { valueAsNumber: true },
                    )}
                  />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
