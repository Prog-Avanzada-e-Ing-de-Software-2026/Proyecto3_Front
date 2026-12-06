import { api } from '../../../lib/api';
import type { Page } from '../../../components/pagination/pagination.types';
import type {
  PlanDetalle,
  AlumnosAsignadosPage,
  CrearPlanRequest,
  ListAlumnosAsignadosParams,
  PlanListado,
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

  createPlan(body: CrearPlanRequest): Promise<PlanDetalle> {
    return api.post<PlanDetalle>('/planes', body);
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
};
