import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getObjetivosPlan } from '../api/objetivos-plan.service';
import type { ListObjetivosPlanParams } from '../types';

export function useObjetivosPlan(params: ListObjetivosPlanParams) {
  return useQuery({
    queryKey: ['objetivos-plan', params],
    queryFn: ({ signal }) => getObjetivosPlan(params, signal),
    placeholderData: keepPreviousData,
  });
}
