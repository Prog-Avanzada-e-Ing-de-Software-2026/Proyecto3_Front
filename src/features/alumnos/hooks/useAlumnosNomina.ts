import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAlumnosNomina } from '../api/alumnos.service';
import type { ListAlumnosNominaParams } from '../types';

export function useAlumnosNomina(params: ListAlumnosNominaParams) {
  const nombre = params.nombre?.trim() || undefined;
  const normalizados: ListAlumnosNominaParams = {
    page: params.page,
    limit: params.limit,
    ...(nombre ? { nombre } : {}),
    ...(params.activo ? { activo: params.activo } : {}),
    ...(params.conProfesor ? { conProfesor: params.conProfesor } : {}),
  };

  return useQuery({
    queryKey: ['alumnos', 'nomina', normalizados],
    queryFn: ({ signal }) => getAlumnosNomina(normalizados, signal),
    placeholderData: keepPreviousData,
  });
}
