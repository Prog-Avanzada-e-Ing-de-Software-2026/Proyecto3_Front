import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useRef, useState, type ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { cn } from '../../../lib/cn';
import { ApiError } from '../../../lib/apiError';
import { useConfirmRestauracion } from '../hooks/useRestauracion';
import { confirmRestauracionSchema } from '../schemas/restauracion.schema';

interface Props {
  token: string;
  onFinish: (result: 'success' | 'invalid') => void;
}

interface PasswordInputProps extends Omit<ComponentProps<'input'>, 'type'> {
  visible: boolean;
  onToggleVisibility: () => void;
  fieldName: string;
}

/**
 * Campo de contraseña con un control que alterna su visibilidad.
 * El control ocupa toda la altura del campo, así que no pinta fondo propio:
 * un fondo superpuesto cubriría el borde del input.
 */
function PasswordInput({
  visible,
  onToggleVisibility,
  fieldName,
  className,
  ...props
}: PasswordInputProps) {
  const VisibilityIcon = visible ? EyeOffIcon : EyeIcon;

  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        className={cn('pr-12', className)}
        {...props}
      />
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="absolute inset-y-0 right-0 hover:bg-transparent"
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${fieldName}`}
        aria-controls={props.id}
        onClick={onToggleVisibility}
      >
        <VisibilityIcon aria-hidden="true" />
      </Button>
    </div>
  );
}

export function ConfirmRestauracionForm({ token, onFinish }: Props) {
  const confirm = useConfirmRestauracion();
  const submitting = useRef(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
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
          visible={showNewPassword}
          onToggleVisibility={() => setShowNewPassword((visible) => !visible)}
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
          visible={showConfirmation}
          onToggleVisibility={() => setShowConfirmation((visible) => !visible)}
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
        {confirm.isPending ? 'Restaurando…' : 'Restaurar contraseña'}
      </Button>
      <output className="sr-only">{confirm.isPending && 'Restaurando…'}</output>
    </form>
  );
}
