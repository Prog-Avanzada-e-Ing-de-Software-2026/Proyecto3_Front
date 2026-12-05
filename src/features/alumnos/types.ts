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
