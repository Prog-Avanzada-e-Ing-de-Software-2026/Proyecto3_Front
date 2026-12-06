import type { Page } from '../../components/pagination/pagination.types';

export type { Ejercicio } from '../ejercicios/types';

export interface AlumnoAsignado {
  id: number;
  nombre: string;
  activo: boolean;
}

export type AlumnosAsignadosPage = Page<AlumnoAsignado>;

export interface ListAlumnosAsignadosParams {
  nombre?: string;
  incluirInactivos?: boolean;
  page: number;
  limit: number;
}

export interface CrearPlanPrescripcion {
  series: number;
  cantidadObjetivo: number;
  rir: number;
  segundosDeDescanso: number;
}

export interface CrearPlanDia {
  fuerza: number[];
}

export interface CrearPlanRequest {
  fechaDesde: string;
  cantidadSemanas: number;
  alumnoId: number;
  objetivoId: number;
  comentario?: string;
  movilidad: number[];
  core: number[];
  dias: CrearPlanDia[];
  prescripcionesSemanales: CrearPlanPrescripcion[];
}

export type SituacionPlan = 'finalizado' | 'vigente' | 'futuro';

export interface PlanListado {
  id: number;
  numeroPlan: number;
  objetivo: { id: number; nombre: string };
  alumno: { id: number; nombre: string };
  profesor: { id: number; nombre: string };
  fechaDesde: string;
  fechaHasta: string;
  cantidadSemanas: number;
  cantidadDias: number;
  situacion: SituacionPlan;
}

export interface EjercicioDelPlanDetalle {
  ejercicioId: number;
  nombre: string;
  orden: number;
  foto: string | null;
}

export interface PlanDetalle {
  id: number;
  numeroPlan: number;
  fechaDesde: string;
  fechaHasta: string;
  fechaRegistro: string;
  comentario: string | null;
  alumno: { id: number; nombre: string };
  profesorId: number;
  objetivo: { id: number; nombre: string };
  movilidad: EjercicioDelPlanDetalle[];
  core: EjercicioDelPlanDetalle[];
  dias: { orden: number; ejercicios: EjercicioDelPlanDetalle[] }[];
  prescripcionesSemanales: {
    nroSemana: number;
    series: number;
    cantidadObjetivo: number;
    rir: number | null;
    segundosDeDescanso: number | null;
  }[];
}
