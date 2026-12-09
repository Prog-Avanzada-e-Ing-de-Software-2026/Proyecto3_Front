import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  updateProfesor,
  isProfesorStateError,
} from '../api/profesores.service';
import type { ProfesorInput } from '../types';

export function useUpdateProfesor() {
  const queryClient = useQueryClient();

  function invalidateProfesores() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProfesorInput }) =>
      updateProfesor(id, input),
    onSuccess: invalidateProfesores,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateProfesores();
    },
    retry: false,
  });
}
