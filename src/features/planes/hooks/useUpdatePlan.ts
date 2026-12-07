import { useMutation, useQueryClient } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';
import type { ModificarPlanRequest } from '../types';

export interface UpdatePlanVariables {
  planId: number;
  body: ModificarPlanRequest;
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ planId, body }: UpdatePlanVariables) =>
      planesService.updatePlan(planId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['planes'] });
    },
    retry: false,
  });
}
