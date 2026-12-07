import { useQuery } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function useAlumnosSeguimiento(dias: number, enabled = true) {
  return useQuery({
    queryKey: ['planes', 'seguimiento', { dias }],
    queryFn: ({ signal }) => planesService.getSeguimiento(dias, signal),
    enabled,
  });
}
