import { ApiError } from '../../../lib/apiError';

export function getAlumnoErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.';
  if (error.status === 403)
    return 'No tenés permiso para realizar esta operación.';
  if (error.status === 404)
    return 'El alumno o su cuenta ya no están disponibles.';
  return error.message;
}
