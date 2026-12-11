import { api } from '../../../lib/api';
import type {
  Asistencias,
  Evolucion,
  Marca,
  PeriodoSeguimiento,
} from '../types';

export function getAsistencias(
  alumnoId: number,
  params: PeriodoSeguimiento,
  signal?: AbortSignal,
) {
  return api.get<Asistencias>(`/seguimiento/asistencias/${alumnoId}`, {
    params,
    signal,
  });
}
export function getRecord(
  alumnoId: number,
  ejercicioId: number,
  signal?: AbortSignal,
) {
  return api.get<{ record: Marca | null }>(
    `/seguimiento/record/${alumnoId}/${ejercicioId}`,
    { signal },
  );
}
export function getEvolucion(
  alumnoId: number,
  ejercicioId: number,
  params: PeriodoSeguimiento,
  signal?: AbortSignal,
) {
  return api.get<Evolucion>(
    `/seguimiento/evolucion/${alumnoId}/${ejercicioId}`,
    { params, signal },
  );
}
