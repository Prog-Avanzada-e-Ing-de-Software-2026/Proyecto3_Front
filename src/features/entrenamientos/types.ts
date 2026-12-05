import type { PaginationParams } from '../../components/pagination/pagination.types';
import type { RangoFechas } from '../../lib/rango-fechas.schema';

export type HistorialParams = PaginationParams & RangoFechas;

interface PlanAsociado {
  id: number;
  numeroPlan: number;
}

export interface EntrenamientoResumen {
  id: number;
  fecha: string;
  plan: PlanAsociado;
}

export interface SerieRealizada {
  cantidad: number;
  peso: number | null;
}

interface EjercicioRealizado {
  nombre: string;
  categoria: string;
  foto: string | null;
  series: SerieRealizada[];
}

export interface EntrenamientoDetalle extends EntrenamientoResumen {
  comentario: string | null;
  ejercicios: EjercicioRealizado[];
}

export interface UltimaCargaResponse {
  ultimaCarga: { fecha: string; series: SerieRealizada[] } | null;
}
