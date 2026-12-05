import type { PaginationParams } from '../../components/pagination/pagination.types';

export interface EjerciciosParams extends PaginationParams {
  nombre?: string;
  categoriaId?: number;
}

export interface Ejercicio {
  id: number;
  nombre: string;
  categoria: string;
  unidad: string;
  material: string | null;
  descripcion: string | null;
  foto: string | null;
}
