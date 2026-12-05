import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';
import type { ListAlumnosAsignadosParams } from '../types';

export function useAlumnosAsignados(
  params: ListAlumnosAsignadosParams,
  opciones: { enabled?: boolean } = {},
) {
  const nombre = params.nombre?.trim() || undefined;

  return useQuery({
    queryKey: [
      'planes',
      'alumnos-asignados',
      {
        nombre,
        incluirInactivos: params.incluirInactivos,
        page: params.page,
        limit: params.limit,
      },
    ],
    queryFn: ({ signal }) =>
      planesService.getAlumnosAsignados({ ...params, nombre }, signal),
    placeholderData: keepPreviousData,
    enabled: opciones.enabled ?? true,
  });
}
