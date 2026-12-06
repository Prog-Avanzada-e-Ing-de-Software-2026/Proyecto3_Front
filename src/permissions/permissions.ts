export const PERMISSIONS = [
  'plan:crear',
  'plan:consultar',
  'plan:eliminar',
  'alumno:consultar',
  'ejercicio:consultar',
  'objetivo-plan:consultar',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export interface UsuarioConPermisos {
  permisos: readonly string[];
}
