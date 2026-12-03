import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function usePlanes(params: {
  page: number;
  limit: number;
  alumnoId?: number;
}) {
  return useQuery({
    queryKey: [
      'planes',
      'listado',
      { alumnoId: params.alumnoId, page: params.page, limit: params.limit },
    ],
    queryFn: ({ signal }) => planesService.getPlanes(params, signal),
    placeholderData: keepPreviousData,
  });
}
