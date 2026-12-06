import { api } from '../../../lib/api';
import type {
  AlumnosAsignadosPage,
  ListAlumnosAsignadosParams,
  PerfilAlumno,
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
