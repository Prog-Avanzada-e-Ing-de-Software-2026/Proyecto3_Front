import type {
  Page,
  PaginationParams,
} from '../../components/pagination/pagination.types';

export interface ObjetivoPlan {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export type ListObjetivosPlanParams = PaginationParams;

export type ObjetivosPlanPage = Page<ObjetivoPlan>;
