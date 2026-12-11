import type { Page } from '../../../components/pagination/pagination.types';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import type {
  Profesor,
  ProfesorInput,
  ProfesorResult,
  ProfesoresParams,
} from '../types';

const path = '/profesores';

export function getProfesores(params: ProfesoresParams, signal: AbortSignal) {
  return api.get<Page<Profesor>>(path, { params, signal });
}

export function createProfesor(input: ProfesorInput) {
  return api.post<ProfesorResult>(path, input);
}

export function updateProfesor(id: number, input: ProfesorInput) {
  return api.put<ProfesorResult>(path + '/' + id, input);
}

export async function deactivateProfesor(id: number): Promise<void> {
  await api.delete(path + '/' + id);
}

export function reactivateProfesor(id: number) {
  return api.post<ProfesorResult>(path + '/' + id + '/reactivar');
}

export function isProfesorStateError(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.status === 404 ||
      (error.status === 409 &&
        error.code !== 'USUARIO_DUPLICADO' &&
        error.code !== 'PROFESOR_DOCUMENTO_DUPLICADO'))
  );
}
