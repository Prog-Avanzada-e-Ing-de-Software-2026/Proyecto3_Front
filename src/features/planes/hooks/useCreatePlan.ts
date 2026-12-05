import { useMutation, useQueryClient } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';
import type { CrearPlanRequest } from '../types';

export function useCreatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CrearPlanRequest) => planesService.createPlan(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['planes'] });
    },
    retry: false,
  });
}
