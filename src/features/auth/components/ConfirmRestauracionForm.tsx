import { Check } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { PasswordInput } from '../../../components/ui/forms/PasswordInput';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import { useConfirmRestauracion } from '../hooks/useRestauracion';
import { confirmRestauracionSchema } from '../schemas/restauracion.schema';

interface Props {
  token: string;
  onFinish: (result: 'success' | 'invalid') => void;
}

export function ConfirmRestauracionForm({ token, onFinish }: Props) {
  const confirm = useConfirmRestauracion();
  const submitting = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(confirmRestauracionSchema),
    defaultValues: { newPassword: '', confirmation: '' },
  });

  async function submit({ newPassword }: { newPassword: string }) {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await confirm.mutateAsync({ token, newPassword });
      onFinish('success');
    } catch (error) {
      const code = error instanceof ApiError ? error.code : undefined;
      if (code === 'TOKEN_RESTAURACION_INVALIDO') {
        onFinish('invalid');
      } else if (code === 'CREDENCIAL_DEBIL') {
        setError(
          'newPassword',
          { message: 'La contraseña debe tener al menos 8 caracteres.' },
          { shouldFocus: true },
        );
      } else if (code === 'SOLICITUD_INVALIDA') {
        if (
          error instanceof ApiError &&
          error.details.some(({ campo }) => campo === 'newPassword')
        ) {
          setError(
            'newPassword',
            { message: 'Revisá la contraseña nueva.' },
            { shouldFocus: true },
          );
        } else {
          setError('root', {
            message: 'No se pudo confirmar el formato de los datos.',
          });
        }
      } else {
        setError('root', {
          message:
            'No se pudo confirmar el resultado. Probá iniciar sesión con la contraseña nueva antes de solicitar otro enlace.',
        });
      }
    } finally {
      confirm.reset();
      submitting.current = false;
    }
  }

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <Field data-invalid={Boolean(errors.newPassword)}>
        <FieldLabel htmlFor="restauracion-password">
          Nueva contraseña
        </FieldLabel>
        <PasswordInput
          id="restauracion-password"
          fieldName="contraseña nueva"
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={Boolean(errors.newPassword)}
          aria-describedby={
            errors.newPassword
              ? 'restauracion-password-help restauracion-password-error'
              : 'restauracion-password-help'
          }
          {...register('newPassword')}
        />
        <FieldDescription id="restauracion-password-help">
          Usá al menos 8 caracteres.
        </FieldDescription>
        <FieldError id="restauracion-password-error">
          {errors.newPassword?.message}
        </FieldError>
      </Field>
      <Field data-invalid={Boolean(errors.confirmation)}>
        <FieldLabel htmlFor="restauracion-confirmation">
          Confirmar contraseña
        </FieldLabel>
        <PasswordInput
          id="restauracion-confirmation"
          fieldName="confirmación de contraseña"
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={Boolean(errors.confirmation)}
          aria-describedby={
            errors.confirmation ? 'restauracion-confirmation-error' : undefined
          }
          {...register('confirmation')}
        />
        <FieldError id="restauracion-confirmation-error">
          {errors.confirmation?.message}
        </FieldError>
      </Field>
      <FieldError>{errors.root?.message}</FieldError>
      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || confirm.isPending}
      >
        <Check aria-hidden="true" />
        {confirm.isPending ? 'Restaurando…' : 'Restaurar contraseña'}
      </Button>
      <output className="sr-only">{confirm.isPending && 'Restaurando…'}</output>
    </form>
  );
}
