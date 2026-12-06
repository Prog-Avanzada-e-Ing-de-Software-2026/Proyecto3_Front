import type { Page } from '../../components/pagination/pagination.types';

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
