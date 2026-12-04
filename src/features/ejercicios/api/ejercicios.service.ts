import type { Page } from '../../../components/pagination/pagination.types';
import { api } from '../../../lib/api';
import type { Ejercicio, EjerciciosParams } from '../types';

export function getEjercicios(params: EjerciciosParams, signal?: AbortSignal) {
  return api.get<Page<Ejercicio>>('/ejercicios', { params, signal });
}
