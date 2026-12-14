import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createProfesor,
  isProfesorStateError,
} from '../api/profesores.service';

export function useCreateProfesor() {
  const queryClient = useQueryClient();

  function invalidateProfesores() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: createProfesor,
    onSuccess: invalidateProfesores,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateProfesores();
    },
    retry: false,
  });
}
