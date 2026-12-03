import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function usePlanes(params: { page: number; limit: number }) {
  return useQuery({
    queryKey: ['planes', 'listado', { page: params.page, limit: params.limit }],
    queryFn: ({ signal }) => planesService.getPlanes(params, signal),
    placeholderData: keepPreviousData,
  });
}
