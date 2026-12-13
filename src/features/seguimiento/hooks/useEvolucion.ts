import { useQuery } from '@tanstack/react-query';
import { getEvolucion } from '../api/seguimiento.service';
import type { PeriodoSeguimiento } from '../types';

export function useEvolucion(
  alumnoId: number,
  ejercicioId: number,
  periodo: PeriodoSeguimiento,
) {
  return useQuery({
    queryKey: ['seguimiento', alumnoId, 'evolucion', ejercicioId, periodo],
    queryFn: ({ signal }) =>
      getEvolucion(alumnoId, ejercicioId, periodo, signal),
  });
}
