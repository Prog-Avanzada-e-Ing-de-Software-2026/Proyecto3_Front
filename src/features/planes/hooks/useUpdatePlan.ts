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
    onSuccess: async (plan, { planId }) => {
      // La respuesta del PUT ya trae el plan persistido: sincroniza el detalle
      // de inmediato y luego invalida para reconciliar listado, vigente y
      // detalle con el servidor.
      queryClient.setQueryData(['planes', 'detalle', planId], plan);
      await queryClient.invalidateQueries({ queryKey: ['planes'] });
    },
    retry: false,
  });
}
