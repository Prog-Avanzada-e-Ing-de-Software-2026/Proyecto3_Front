import { api } from '../../../lib/api';
import type {
  AlumnosAsignadosPage,
  AlumnosNominaPage,
  ListAlumnosAsignadosParams,
  ListAlumnosNominaParams,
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

export function getAlumnosNomina(
  params: ListAlumnosNominaParams,
  signal?: AbortSignal,
) {
  return api.get<AlumnosNominaPage>('/alumnos/nomina', {
    params,
    signal,
  });
}
