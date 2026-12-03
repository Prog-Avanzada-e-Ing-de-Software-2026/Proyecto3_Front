import { useFormContext } from 'react-hook-form';
import { Textarea } from '../../../components/ui/forms/Textarea';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import type { PlanFormValues } from '../schemas/plan.schema';

export function ComentarioField() {
  const {
    register,
    formState: { errors },
  } = useFormContext<PlanFormValues>();

  return (
    <Field data-invalid={Boolean(errors.comentario)}>
      <FieldLabel htmlFor="plan-comentario">Comentario (opcional)</FieldLabel>
      <Textarea
        id="plan-comentario"
        rows={3}
        aria-invalid={Boolean(errors.comentario)}
        aria-describedby={
          errors.comentario ? 'plan-comentario-error' : undefined
        }
        {...register('comentario')}
      />
      <FieldError id="plan-comentario-error">
        {errors.comentario?.message}
      </FieldError>
    </Field>
  );
}
