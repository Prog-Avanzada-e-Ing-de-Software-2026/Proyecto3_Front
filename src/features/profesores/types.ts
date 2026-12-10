import type { PaginationParams } from '../../components/pagination/pagination.types';

export type EstadoProfesor = 'activo' | 'baja';

export interface ProfesorInput {
  nombre: string;
  numeroDocumento: string;
  numeroTelefono: string;
  fechaNacimiento: string;
  email: string;
  fechaIngreso?: string;
}

export interface Profesor extends Omit<ProfesorInput, 'fechaIngreso'> {
  id: number;
  fechaIngreso: string;
  cantidadAlumnos: number;
  estado: EstadoProfesor;
}

export interface ProfesoresParams extends PaginationParams {
  nombre?: string;
  estado?: EstadoProfesor;
}

export interface ProfesorResult {
  id: number;
  mensaje: string;
}
