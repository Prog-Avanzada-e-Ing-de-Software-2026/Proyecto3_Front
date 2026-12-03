import type { Page } from '../../components/pagination/pagination.types';

export interface AlumnoAsignado {
  id: number;
  nombre: string;
}

export interface ObjetivoPlan {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface Ejercicio {
  id: number;
  nombre: string;
  categoria: string;
  material: string | null;
  unidad: string;
  descripcion: string | null;
  foto: string | null;
}

export type AlumnosAsignadosPage = Page<AlumnoAsignado>;
export type ObjetivosPlanPage = Page<ObjetivoPlan>;
export type EjerciciosPage = Page<Ejercicio>;

export interface ListAlumnosAsignadosParams {
  nombre?: string;
  page: number;
  limit: number;
}

export interface ListObjetivosPlanParams {
  page: number;
  limit: number;
}

export interface ListEjerciciosParams {
  nombre?: string;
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

export interface EjercicioDelPlan {
  id: number;
  nombre: string;
  orden: number;
  foto: string | null;
}

export interface PrescripcionSemanalDelPlan {
  nroSemana: number;
  series: number;
  cantidadObjetivo: number;
  rir: number;
  segundosDeDescanso: number;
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

export interface PlanRegistrado {
  id: number;
  numeroPlan: number;
  fechaRegistro: string;
  fechaDesde: string;
  fechaHasta: string;
  cantidadSemanas: number;
  comentario: string | null;
  alumno: { id: number; nombre: string };
  profesor: { id: number; nombre: string };
  objetivo: { id: number; nombre: string };
  movilidad: EjercicioDelPlan[];
  core: EjercicioDelPlan[];
  dias: { orden: number; fuerza: EjercicioDelPlan[] }[];
  prescripcionesSemanales: PrescripcionSemanalDelPlan[];
}
