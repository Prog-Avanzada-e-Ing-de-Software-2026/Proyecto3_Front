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
