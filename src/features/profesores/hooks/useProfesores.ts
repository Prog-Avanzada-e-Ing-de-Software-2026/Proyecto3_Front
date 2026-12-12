import { useQuery } from '@tanstack/react-query';
import { getProfesores } from '../api/profesores.service';
import type { ProfesoresParams } from '../types';

export function useProfesores(params: ProfesoresParams) {
  return useQuery({
    queryKey: ['profesores', params],
    queryFn: ({ signal }) => getProfesores(params, signal),
  });
}
