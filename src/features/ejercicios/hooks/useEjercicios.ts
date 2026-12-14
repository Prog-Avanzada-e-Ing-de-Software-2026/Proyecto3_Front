import { useQuery } from '@tanstack/react-query';
import { getEjercicios } from '../api/ejercicios.service';
import type { EjerciciosParams } from '../types';

export function useEjercicios(params: EjerciciosParams) {
  return useQuery({
    queryKey: ['ejercicios', params],
    queryFn: ({ signal }) => getEjercicios(params, signal),
    enabled: Boolean(params.nombre?.trim()) || params.categoriaId !== undefined,
  });
}
