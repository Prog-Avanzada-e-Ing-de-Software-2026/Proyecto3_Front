import type {
  Page,
  PaginationParams,
} from '../../components/pagination/pagination.types';

export interface AlumnoAsignado {
  id: number;
  nombre: string;
  observaciones: string | null;
  activo: boolean;
}

export type AlumnosAsignadosPage = Page<AlumnoAsignado>;

export interface ListAlumnosAsignadosParams {
  nombre?: string;
  incluirInactivos?: boolean;
  page: number;
  limit: number;
}

export interface PerfilAlumno {
  id: number;
  nombre: string;
  fechaNacimiento: string;
  numeroDocumento: string;
  numeroTelefono: string;
  fechaIngreso: string;
  observaciones: string | null;
  profesorAsignado: { id: number; nombre: string } | null;
}

export interface AlumnoNomina {
  id: number;
  nombre: string;
  numeroDocumento: string;
  numeroTelefono: string;
  fechaNacimiento: string;
  fechaIngreso: string;
  observaciones: string | null;
  email: string;
  activo: boolean;
  profesorAsignado: { id: number; nombre: string } | null;
}

export type AlumnosNominaPage = Page<AlumnoNomina>;

export interface ListAlumnosNominaParams extends PaginationParams {
  nombre?: string;
  activo?: 'true' | 'false';
  conProfesor?: 'true' | 'false';
}

export interface AlumnoDatosInput {
  nombre: string;
  numeroDocumento: string;
  numeroTelefono: string;
  fechaNacimiento: string;
  email: string;
  fechaIngreso?: string;
  observaciones?: string | null;
}

export interface CreateAlumnoInput extends AlumnoDatosInput {
  profesorId: number;
}

export type UpdateAlumnoInput = AlumnoDatosInput;

export interface AlumnoResult {
  id: number;
  mensaje: string;
}

export interface AssignProfesorInput {
  profesorId: number;
}
