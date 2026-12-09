import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  reactivateProfesor,
  isProfesorStateError,
} from '../api/profesores.service';

export function useReactivateProfesor() {
  const queryClient = useQueryClient();

  function invalidateProfesores() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: reactivateProfesor,
    onSuccess: invalidateProfesores,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateProfesores();
    },
    retry: false,
  });
}
