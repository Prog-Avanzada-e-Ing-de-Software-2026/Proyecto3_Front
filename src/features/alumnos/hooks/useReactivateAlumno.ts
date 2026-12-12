import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAlumnoStateError, reactivateAlumno } from '../api/alumnos.service';

export function useReactivateAlumno() {
  const queryClient = useQueryClient();

  function invalidateAlumnos() {
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'nomina'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'asignados'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'me'] });
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: reactivateAlumno,
    onSuccess: invalidateAlumnos,
    onError: (error) => {
      if (isAlumnoStateError(error)) invalidateAlumnos();
    },
    retry: false,
  });
}
