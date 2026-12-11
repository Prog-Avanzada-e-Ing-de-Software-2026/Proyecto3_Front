import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import type {
  AlumnoResult,
  AlumnosAsignadosPage,
  AlumnosNominaPage,
  AssignProfesorInput,
  CreateAlumnoInput,
  ListAlumnosAsignadosParams,
  ListAlumnosNominaParams,
  PerfilAlumno,
  UpdateAlumnoInput,
} from '../types';

export function getPerfilAlumno(signal?: AbortSignal) {
  return api.get<PerfilAlumno>('/alumnos/me', { signal });
}

export function getAlumnosAsignados(
  params: ListAlumnosAsignadosParams,
  signal?: AbortSignal,
) {
  return api.get<AlumnosAsignadosPage>('/alumnos/asignados', {
    params,
    signal,
  });
}

export function getAlumnosNomina(
  params: ListAlumnosNominaParams,
  signal?: AbortSignal,
) {
  return api.get<AlumnosNominaPage>('/alumnos/nomina', {
    params,
    signal,
  });
}

export function createAlumno(input: CreateAlumnoInput) {
  return api.post<AlumnoResult>('/alumnos', input);
}

export function updateAlumno(id: number, input: UpdateAlumnoInput) {
  return api.put<AlumnoResult>('/alumnos/' + id, input);
}

export function assignProfesor(id: number, input: AssignProfesorInput) {
  return api.put<AlumnoResult>('/alumnos/' + id + '/profesor', input);
}

export async function deactivateAlumno(id: number): Promise<void> {
  await api.delete('/alumnos/' + id);
}

export function reactivateAlumno(id: number) {
  return api.post<AlumnoResult>('/alumnos/' + id + '/reactivar');
}

export function isAlumnoStateError(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.status === 404 ||
      (error.status === 409 &&
        error.code !== 'ALUMNO_DOCUMENTO_DUPLICADO' &&
        error.code !== 'USUARIO_DUPLICADO'))
  );
}
