import { useQuery } from '@tanstack/react-query';
import { getPerfilAlumno } from '../api/alumnos.service';

export function usePerfilAlumno(usuarioId: number | undefined) {
  return useQuery({
    // El ID de usuario distingue cuentas en caché. El endpoint obtiene el perfil desde la sesión.
    queryKey: ['alumnos', 'me', usuarioId],
    queryFn: ({ signal }) => getPerfilAlumno(signal),
    enabled: usuarioId !== undefined,
  });
}
