import { useQuery } from '@tanstack/react-query';
import { getAsistencias } from '../api/seguimiento.service';
import type { PeriodoSeguimiento } from '../types';

export function useAsistencias(alumnoId: number, periodo: PeriodoSeguimiento) {
  return useQuery({
    queryKey: ['seguimiento', alumnoId, 'asistencias', periodo],
    queryFn: ({ signal }) => getAsistencias(alumnoId, periodo, signal),
  });
}
