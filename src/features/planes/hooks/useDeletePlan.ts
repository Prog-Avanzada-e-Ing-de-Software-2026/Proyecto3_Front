import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../lib/apiError';
import { planesService } from '../api/planes.service';

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: number) => planesService.deletePlan(planId),
    onSuccess: async (_data, planId) => {
      // Remove the deleted plan so remounting its detail cannot serve stale
      // data, then refresh every plan list that may still contain it.
      queryClient.removeQueries({ queryKey: ['planes', 'detalle', planId] });
      await queryClient.invalidateQueries({ queryKey: ['planes'] });
    },
    onError: async (error, planId) => {
      if (!(error instanceof ApiError)) return;
      if (error.status === 404) {
        queryClient.removeQueries({ queryKey: ['planes', 'detalle', planId] });
      }
      // A 404 means the plan is already gone and a timeout leaves the result
      // unknown. Mark the plan queries stale without refetching while the
      // dialog is open, so returning to the history shows updated data.
      if (error.status === 404 || error.kind === 'timeout') {
        await queryClient.invalidateQueries({
          queryKey: ['planes'],
          refetchType: 'none',
        });
      }
    },
    retry: false,
  });
}
