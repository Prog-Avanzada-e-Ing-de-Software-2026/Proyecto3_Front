import { useQuery } from '@tanstack/react-query';
import { getEntrenamientoById } from '../api/entrenamientos.service';

export function useEntrenamiento(id: number) {
  return useQuery({
    queryKey: ['entrenamientos', id],
    queryFn: ({ signal }) => getEntrenamientoById(id, signal),
  });
}
