import {
  Field,
  FieldDescription,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { CLASE_SELECT } from '../lib/plan-styles';
import type { PlanListado } from '../types';

interface CopiaOrigenFieldProps {
  planes: readonly PlanListado[];
  copiaPlanId?: number;
  copia?: { numeroPlan: number; objetivo: string };
  onChange: (id?: number) => void;
}

export function CopiaOrigenField({
  planes,
  copiaPlanId,
  copia,
  onChange,
}: CopiaOrigenFieldProps) {
  const seleccionadoEnLista = planes.some((plan) => plan.id === copiaPlanId);

  return (
    <Field>
      <FieldLabel htmlFor="plan-copiar">Copiar de</FieldLabel>
      <select
        id="plan-copiar"
        className={CLASE_SELECT}
        value={copiaPlanId ?? ''}
        onChange={(event) =>
          onChange(event.target.value ? Number(event.target.value) : undefined)
        }
        aria-describedby="plan-copiar-ayuda"
      >
        <option value="">— desde cero —</option>
        {!seleccionadoEnLista && copia && copiaPlanId !== undefined && (
          <option value={copiaPlanId}>
            Plan #{copia.numeroPlan} · {copia.objetivo}
          </option>
        )}
        {planes.map((plan) => (
          <option key={plan.id} value={plan.id}>
            Plan #{plan.numeroPlan} · {plan.objetivo.nombre} ·{' '}
            {plan.alumno.nombre}
          </option>
        ))}
      </select>
      <FieldDescription id="plan-copiar-ayuda">
        Elegí un plan propio para copiar su estructura y prescripciones. La
        fecha de inicio queda vacía.
      </FieldDescription>
    </Field>
  );
}
