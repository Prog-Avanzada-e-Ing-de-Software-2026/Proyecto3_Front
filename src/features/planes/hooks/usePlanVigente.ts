import { useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function usePlanVigente(alumnoId: number | undefined) {
  return useQuery({
    queryKey: ['planes', 'vigente', alumnoId],
    queryFn: ({ signal }) =>
      planesService.getPlanVigente(alumnoId as number, signal),
    enabled: alumnoId !== undefined,
  });
}
