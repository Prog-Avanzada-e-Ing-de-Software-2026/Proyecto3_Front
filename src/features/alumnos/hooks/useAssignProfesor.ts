import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assignProfesor, isAlumnoStateError } from '../api/alumnos.service';

export function useAssignProfesor() {
  const queryClient = useQueryClient();

  function invalidateAlumnos() {
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'nomina'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'asignados'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'me'] });
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: ({ id, profesorId }: { id: number; profesorId: number }) =>
      assignProfesor(id, { profesorId }),
    onSuccess: invalidateAlumnos,
    onError: (error) => {
      if (isAlumnoStateError(error)) invalidateAlumnos();
    },
    retry: false,
  });
}
