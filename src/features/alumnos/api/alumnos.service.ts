import { api } from '../../../lib/api';
import type { PerfilAlumno } from '../types';

export function getPerfilAlumno(signal?: AbortSignal) {
  return api.get<PerfilAlumno>('/alumnos/me', { signal });
}
