import { LogIn } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate } from 'react-router';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { PasswordInput } from '../../../components/ui/forms/PasswordInput';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { ApiError } from '../../../lib/apiError';
import type { LoginCredentials } from '../auth.types';
import { useAuth } from '../hooks/useAuth';
import { useLogin } from '../hooks/useLogin';
import { requestRestauracionPath } from '../restauracion.routes';
import { loginSchema } from '../schemas/login.schema';

export function LoginPage() {
  const { user, isLoading, error: sessionError } = useAuth();
  const login = useLogin();
  const submitting = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function submit(credentials: LoginCredentials) {
    if (submitting.current || isLoading) return;
    submitting.current = true;
    try {
      await login.mutateAsync(credentials);
    } catch (error) {
      setError('root', {
        message:
          error instanceof ApiError && error.status === 401
            ? 'El correo electrónico o la contraseña no son válidos.'
            : 'No se pudo iniciar sesión. Intentá nuevamente.',
      });
    } finally {
      login.reset();
      submitting.current = false;
    }
  }

  if (user) return <Navigate to="/" replace />;

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Iniciar sesión</h1>
      {sessionError && (
        <Alert className="mb-4">
          No pudimos comprobar tu sesión. Si el problema persiste, intentá más
          tarde.
        </Alert>
      )}
      <form
        className="space-y-4"
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="login-email">Correo electrónico</FieldLabel>
          <Input
            id="login-email"
            type="email"
            autoComplete="username"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
          <FieldError id="login-email-error">
            {errors.email?.message}
          </FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="login-password">Contraseña</FieldLabel>
          <PasswordInput
            id="login-password"
            fieldName="contraseña"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'login-password-error' : undefined
            }
            {...register('password')}
          />
          <FieldError id="login-password-error">
            {errors.password?.message}
          </FieldError>
        </Field>
        <FieldError>{errors.root?.message}</FieldError>
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || login.isPending}
        >
          <LogIn aria-hidden="true" />
          {login.isPending ? 'Ingresando…' : 'Ingresar'}
        </Button>
        <output className="sr-only">
          {isLoading && 'Comprobando sesión…'}
          {login.isPending && 'Ingresando…'}
        </output>
      </form>
      <Button asChild variant="ghost" className="mt-2 w-full">
        <Link to={requestRestauracionPath}>Olvidé mi contraseña</Link>
      </Button>
    </>
  );
}
