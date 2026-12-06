import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAlumnosAsignados } from '../api/alumnos.service';
import type { ListAlumnosAsignadosParams } from '../types';

export function useAlumnosAsignados(
  params: ListAlumnosAsignadosParams,
  opciones: { enabled?: boolean } = {},
) {
  const nombre = params.nombre?.trim() || undefined;

  return useQuery({
    queryKey: [
      'alumnos',
      'asignados',
      {
        nombre,
        incluirInactivos: params.incluirInactivos,
        page: params.page,
        limit: params.limit,
      },
    ],
    queryFn: ({ signal }) => getAlumnosAsignados({ ...params, nombre }, signal),
    placeholderData: keepPreviousData,
    enabled: opciones.enabled ?? true,
  });
}
