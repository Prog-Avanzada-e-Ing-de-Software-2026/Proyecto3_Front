import type { UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../../lib/apiError';
import { profesorFormSchema } from '../schemas/profesor-form.schema';
import type { ProfesorFormFields } from '../schemas/profesor-form.schema';

export function getProfesorErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.';
  if (error.status === 403)
    return 'No tenés permiso para realizar esta operación.';
  if (error.status === 404)
    return 'El profesor o su cuenta ya no están disponibles.';
  return error.message;
}
export function setProfesorFormErrors(
  error: unknown,
  setError: UseFormSetError<ProfesorFormFields>,
) {
  if (error instanceof ApiError && error.status === 400) {
    const details = error.details.filter(({ campo }) =>
      Object.hasOwn(profesorFormSchema.shape, campo),
    );
    for (const [index, { campo, mensaje }] of details.entries()) {
      setError(
        campo as keyof ProfesorFormFields,
        { message: mensaje },
        { shouldFocus: index === 0 },
      );
    }
    if (details.length && details.length === error.details.length) return;
  }

  if (error instanceof ApiError && error.status === 409) {
    const field =
      error.code === 'USUARIO_DUPLICADO'
        ? 'email'
        : error.code === 'PROFESOR_DOCUMENTO_DUPLICADO'
          ? 'numeroDocumento'
          : null;
    if (field) {
      setError(field, { message: error.message }, { shouldFocus: true });
      return;
    }
  }

  setError('root', {
    message: getProfesorErrorMessage(
      error,
      'No se pudieron guardar los datos del profesor.',
    ),
  });
}
