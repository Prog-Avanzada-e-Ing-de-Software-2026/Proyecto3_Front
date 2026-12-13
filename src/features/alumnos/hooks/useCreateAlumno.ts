import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createAlumno, isAlumnoStateError } from '../api/alumnos.service';

export function useCreateAlumno() {
  const queryClient = useQueryClient();

  function invalidateAlumnos() {
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'nomina'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'asignados'] });
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: createAlumno,
    onSuccess: invalidateAlumnos,
    onError: (error) => {
      if (isAlumnoStateError(error)) invalidateAlumnos();
    },
    retry: false,
  });
}
