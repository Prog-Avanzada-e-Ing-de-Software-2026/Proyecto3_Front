import { useQuery } from '@tanstack/react-query';
import { getUltimaCarga } from '../api/entrenamientos.service';

export function useUltimaCarga(ejercicioId: number) {
  return useQuery({
    queryKey: ['entrenamientos', 'ultima-carga', ejercicioId],
    queryFn: ({ signal }) => getUltimaCarga(ejercicioId, signal),
  });
}
