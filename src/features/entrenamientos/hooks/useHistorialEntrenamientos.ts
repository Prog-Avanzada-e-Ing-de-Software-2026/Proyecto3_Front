import { useQuery } from '@tanstack/react-query';
import { getHistorialEntrenamientos } from '../api/entrenamientos.service';
import type { HistorialParams } from '../types';

export function useHistorialEntrenamientos(
  alumnoId: number,
  params: HistorialParams,
) {
  return useQuery({
    queryKey: ['entrenamientos', 'historial', alumnoId, params],
    queryFn: ({ signal }) =>
      getHistorialEntrenamientos(alumnoId, params, signal),
  });
}
