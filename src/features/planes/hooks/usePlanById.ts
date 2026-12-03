import { useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function usePlanById(planId: number) {
  const valido = Number.isInteger(planId) && planId > 0;

  return useQuery({
    queryKey: ['planes', 'detalle', planId],
    queryFn: ({ signal }) => planesService.getPlanById(planId, signal),
    enabled: valido,
  });
}
