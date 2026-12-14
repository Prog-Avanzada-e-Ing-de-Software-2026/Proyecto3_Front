import { api } from '../../../lib/api';
import type { Page } from '../../../components/pagination/pagination.types';
import type {
  PlanDetalle,
  CrearPlanRequest,
  ModificarPlanRequest,
  PlanListado,
  SeguimientoResponse,
} from '../types';

export const planesService = {
  createPlan(body: CrearPlanRequest): Promise<PlanDetalle> {
    return api.post<PlanDetalle>('/planes', body);
  },

  updatePlan(planId: number, body: ModificarPlanRequest): Promise<PlanDetalle> {
    return api.put<PlanDetalle>(`/planes/${planId}`, body);
  },

  getPlanes(
    params: { page: number; limit: number; alumnoId?: number },
    signal?: AbortSignal,
  ): Promise<Page<PlanListado>> {
    return api.get<Page<PlanListado>>('/planes', { params, signal });
  },

  getPlanById(planId: number, signal?: AbortSignal): Promise<PlanDetalle> {
    return api.get<PlanDetalle>(`/planes/${planId}`, { signal });
  },

  getPlanVigente(alumnoId: number, signal?: AbortSignal): Promise<PlanDetalle> {
    return api.get<PlanDetalle>(`/planes/vigente/${alumnoId}`, { signal });
  },

  getSeguimiento(
    dias: number,
    signal?: AbortSignal,
  ): Promise<SeguimientoResponse> {
    return api.get<SeguimientoResponse>('/planes/seguimiento', {
      params: { dias },
      signal,
    });
  },

  deletePlan(planId: number): Promise<void> {
    return api.delete<void>(`/planes/${planId}`);
  },
};
