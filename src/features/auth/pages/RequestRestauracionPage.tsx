import { ArrowLeft, Mail } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import { useRequestRestauracion } from '../hooks/useRestauracion';
import { requestRestauracionSchema } from '../schemas/restauracion.schema';

export function RequestRestauracionPage() {
  const request = useRequestRestauracion();
  const submitting = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(requestRestauracionSchema),
    defaultValues: { email: '' },
  });

  async function submit(values: { email: string }) {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await request.mutateAsync(values);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'SOLICITUD_INVALIDA') {
        if (error.details.some(({ campo }) => campo === 'email')) {
          setError(
            'email',
            { message: 'Revisá el correo electrónico ingresado.' },
            { shouldFocus: true },
          );
        } else {
          setError('root', { message: 'Revisá los datos de la solicitud.' });
        }
      } else {
        setError('root', {
          message: 'No se pudo solicitar el enlace. Intentá nuevamente.',
        });
      }
    } finally {
      submitting.current = false;
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Solicitar enlace de restauración</h1>
      {request.isSuccess ? (
        <output className="block">{request.data.message}</output>
      ) : (
        <>
          <p className="text-muted">
            Ingresá el correo electrónico que usás para iniciar sesión.
          </p>
          <form
            className="space-y-4"
            noValidate
            onSubmit={(event) => void handleSubmit(submit)(event)}
          >
            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="restauracion-email">
                Correo electrónico
              </FieldLabel>
              <Input
                id="restauracion-email"
                type="email"
                autoComplete="email"
                enterKeyHint="send"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'restauracion-email-error' : undefined
                }
                {...register('email')}
              />
              <FieldError id="restauracion-email-error">
                {errors.email?.message}
              </FieldError>
            </Field>
            <FieldError>{errors.root?.message}</FieldError>
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || request.isPending}
            >
              <Mail aria-hidden="true" />
              {request.isPending ? 'Enviando…' : 'Enviar enlace'}
            </Button>
            <output className="sr-only">
              {request.isPending && 'Enviando…'}
            </output>
          </form>
        </>
      )}
      <Button asChild variant="ghost" className="w-full">
        <Link to="/login">
          <ArrowLeft aria-hidden="true" />
          Volver a iniciar sesión
        </Link>
      </Button>
    </div>
  );
}
