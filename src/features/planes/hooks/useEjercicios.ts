import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';
import type { ListEjerciciosParams } from '../types';

export function useEjercicios(params: ListEjerciciosParams) {
  const nombre = params.nombre?.trim() || undefined;

  return useQuery({
    queryKey: [
      'planes',
      'ejercicios',
      { nombre, page: params.page, limit: params.limit },
    ],
    queryFn: ({ signal }) =>
      planesService.getEjercicios({ ...params, nombre }, signal),
    placeholderData: keepPreviousData,
  });
}
