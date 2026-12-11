import type { UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../../lib/apiError';
import { alumnoDatosSchema } from '../schemas/alumno-form.schema';
import type { AlumnoFormFields } from '../schemas/alumno-form.schema';

export function getAlumnoErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.';
  if (error.status === 403)
    return 'No tenés permiso para realizar esta operación.';
  if (error.status === 404)
    return 'El alumno o su cuenta ya no están disponibles.';
  return error.message;
}

export function getAssignProfesorErrorMessage(
  error: unknown,
  fallback: string,
) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'ALUMNO_NO_ENCONTRADO':
        return 'El alumno ya no está disponible.';
      case 'PROFESOR_NO_ENCONTRADO':
        return 'El profesor seleccionado ya no está disponible.';
      case 'ALUMNO_INACTIVO':
        return 'El alumno no está activo; no se puede asignar un profesor.';
      case 'PROFESOR_INACTIVO':
        return 'El profesor seleccionado no está activo. Elegí otro.';
      case 'CONFLICTO':
        return 'La asignación cambió mientras la confirmabas. Revisá el estado actual.';
    }
  }
  return getAlumnoErrorMessage(error, fallback);
}

export function setAlumnoFormErrors(
  error: unknown,
  setError: UseFormSetError<AlumnoFormFields>,
) {
  if (error instanceof ApiError && error.status === 400) {
    const details = error.details.filter(({ campo }) =>
      Object.hasOwn(alumnoDatosSchema.shape, campo),
    );
    for (const [index, { campo, mensaje }] of details.entries()) {
      setError(
        campo as keyof AlumnoFormFields,
        { message: mensaje },
        { shouldFocus: index === 0 },
      );
    }
    if (details.length && details.length === error.details.length) return;
  }

  if (error instanceof ApiError && error.status === 409) {
    const field =
      error.code === 'ALUMNO_DOCUMENTO_DUPLICADO'
        ? 'numeroDocumento'
        : error.code === 'USUARIO_DUPLICADO'
          ? 'email'
          : null;
    if (field) {
      setError(field, { message: error.message }, { shouldFocus: true });
      return;
    }
  }

  setError('root', {
    message: getAlumnoErrorMessage(
      error,
      'No se pudieron guardar los datos del alumno.',
    ),
  });
}
