import { useMutation, useQueryClient } from '@tanstack/react-query';
import { planesService } from '../api/planes.service';

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: number) => planesService.deletePlan(planId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['planes'] });
    },
    retry: false,
  });
}
