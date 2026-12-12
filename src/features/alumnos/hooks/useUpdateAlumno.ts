import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAlumnoStateError, updateAlumno } from '../api/alumnos.service';
import type { UpdateAlumnoInput } from '../types';

export function useUpdateAlumno() {
  const queryClient = useQueryClient();

  function invalidateAlumnos() {
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'nomina'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'asignados'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos', 'me'] });
  }

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateAlumnoInput }) =>
      updateAlumno(id, input),
    onSuccess: invalidateAlumnos,
    onError: (error) => {
      if (isAlumnoStateError(error)) invalidateAlumnos();
    },
    retry: false,
  });
}
