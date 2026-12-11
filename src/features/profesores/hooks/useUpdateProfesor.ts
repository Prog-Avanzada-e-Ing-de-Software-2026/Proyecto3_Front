import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  updateProfesor,
  isProfesorStateError,
} from '../api/profesores.service';
import type { ProfesorInput } from '../types';

export function useUpdateProfesor() {
  const queryClient = useQueryClient();

  function invalidateAffected() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos'] });
  }

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProfesorInput }) =>
      updateProfesor(id, input),
    onSuccess: invalidateAffected,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateAffected();
    },
    retry: false,
  });
}
