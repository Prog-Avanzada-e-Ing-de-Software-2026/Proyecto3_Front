import { useQuery } from '@tanstack/react-query';
import { getRecord } from '../api/seguimiento.service';

export function useRecord(alumnoId: number, ejercicioId: number) {
  return useQuery({
    queryKey: ['seguimiento', alumnoId, 'record', ejercicioId],
    queryFn: ({ signal }) => getRecord(alumnoId, ejercicioId, signal),
  });
}
