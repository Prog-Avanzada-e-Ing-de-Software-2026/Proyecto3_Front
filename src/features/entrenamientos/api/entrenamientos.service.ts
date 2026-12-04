import type { Page } from '../../../components/pagination/pagination.types';
import { api } from '../../../lib/api';
import type {
  EntrenamientoDetalle,
  EntrenamientoResumen,
  HistorialParams,
  UltimaCargaResponse,
} from '../types';

export function getHistorialEntrenamientos(
  alumnoId: number,
  params: HistorialParams,
  signal?: AbortSignal,
) {
  return api.get<Page<EntrenamientoResumen>>(
    `/entrenamientos/historial/${alumnoId}`,
    { params, signal },
  );
}

export function getEntrenamientoById(id: number, signal?: AbortSignal) {
  return api.get<EntrenamientoDetalle>(`/entrenamientos/${id}`, { signal });
}

export function getUltimaCarga(ejercicioId: number, signal?: AbortSignal) {
  return api.get<UltimaCargaResponse>(
    `/entrenamientos/ultima-carga/${ejercicioId}`,
    { signal },
  );
}
