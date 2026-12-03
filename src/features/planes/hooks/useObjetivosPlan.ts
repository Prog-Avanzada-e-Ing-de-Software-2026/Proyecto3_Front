import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';
import type { ListObjetivosPlanParams } from '../types';

export function useObjetivosPlan(params: ListObjetivosPlanParams) {
  return useQuery({
    queryKey: [
      'planes',
      'objetivos-plan',
      { page: params.page, limit: params.limit },
    ],
    queryFn: ({ signal }) => planesService.getObjetivosPlan(params, signal),
    placeholderData: keepPreviousData,
  });
}
