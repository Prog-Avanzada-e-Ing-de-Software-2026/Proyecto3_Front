import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  deactivateProfesor,
  isProfesorStateError,
} from '../api/profesores.service';

export function useDeactivateProfesor() {
  const queryClient = useQueryClient();

  function invalidateProfesores() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
  }

  return useMutation({
    mutationFn: deactivateProfesor,
    onSuccess: invalidateProfesores,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateProfesores();
    },
    retry: false,
  });
}
