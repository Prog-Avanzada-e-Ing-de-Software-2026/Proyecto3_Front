import {
  Field,
  FieldDescription,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/forms/Select';
import type { PlanListado } from '../types';

const SIN_ORIGEN = 'sin-origen';

interface CopiaOrigenFieldProps {
  planes: readonly PlanListado[];
  copiaPlanId?: number;
  copia?: { numeroPlan: number; objetivo: string };
  onChange: (id?: number) => void;
  portalContainer?: HTMLElement | null;
}

export function CopiaOrigenField({
  planes,
  copiaPlanId,
  copia,
  onChange,
  portalContainer,
}: CopiaOrigenFieldProps) {
  const seleccionadoEnLista = planes.some((plan) => plan.id === copiaPlanId);

  return (
    <Field>
      <FieldLabel htmlFor="plan-copiar">Copiar de</FieldLabel>
      <Select
        value={copiaPlanId !== undefined ? String(copiaPlanId) : SIN_ORIGEN}
        onValueChange={(valor) =>
          onChange(valor === SIN_ORIGEN ? undefined : Number(valor))
        }
      >
        <SelectTrigger id="plan-copiar" aria-describedby="plan-copiar-ayuda">
          <SelectValue placeholder="— desde cero —" />
        </SelectTrigger>
        <SelectContent container={portalContainer}>
          <SelectItem value={SIN_ORIGEN}>— desde cero —</SelectItem>
          {!seleccionadoEnLista && copia && copiaPlanId !== undefined && (
            <SelectItem value={String(copiaPlanId)}>
              Plan #{copia.numeroPlan} · {copia.objetivo}
            </SelectItem>
          )}
          {planes.map((plan) => (
            <SelectItem key={plan.id} value={String(plan.id)}>
              Plan #{plan.numeroPlan} · {plan.objetivo.nombre} ·{' '}
              {plan.alumno.nombre}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription id="plan-copiar-ayuda">
        Elegí un plan propio para copiar su estructura y prescripciones. La
        fecha de inicio queda vacía.
      </FieldDescription>
    </Field>
  );
}
