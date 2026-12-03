import {
  Field,
  FieldDescription,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { CLASE_SELECT } from '../plan-styles';

interface CopiaOrigenFieldProps {
  copia?: { numeroPlan: number; objetivo: string };
}

export function CopiaOrigenField({ copia }: CopiaOrigenFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor="plan-copiar">Copiar de</FieldLabel>
      <select
        id="plan-copiar"
        className={CLASE_SELECT}
        disabled
        aria-describedby="plan-copiar-ayuda"
      >
        <option>
          {copia
            ? `Plan #${copia.numeroPlan} · ${copia.objetivo}`
            : '— desde cero —'}
        </option>
      </select>
      <FieldDescription id="plan-copiar-ayuda">
        {copia
          ? 'Se copian estructura y prescripciones; elegí una fecha de inicio nueva.'
          : 'Elegí un plan del listado para copiarlo.'}
      </FieldDescription>
    </Field>
  );
}
