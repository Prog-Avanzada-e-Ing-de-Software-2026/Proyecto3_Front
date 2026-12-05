import { api } from '../../../lib/api';
import type { Page } from '../../../components/pagination/pagination.types';
import type {
  AlumnosAsignadosPage,
  CrearPlanRequest,
  ListAlumnosAsignadosParams,
  PlanDetalle,
  PlanListado,
  PlanRegistrado,
} from '../types';

export const planesService = {
  getAlumnosAsignados(
    params: ListAlumnosAsignadosParams,
    signal?: AbortSignal,
  ): Promise<AlumnosAsignadosPage> {
    return api.get<AlumnosAsignadosPage>('/alumnos/asignados', {
      params,
      signal,
    });
  },

  createPlan(body: CrearPlanRequest): Promise<PlanRegistrado> {
    return api.post<PlanRegistrado>('/planes', body);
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
};
