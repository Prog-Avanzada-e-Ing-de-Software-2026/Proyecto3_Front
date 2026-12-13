import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  deactivateProfesor,
  isProfesorStateError,
} from '../api/profesores.service';

export function useDeactivateProfesor() {
  const queryClient = useQueryClient();

  function invalidateAffected() {
    void queryClient.invalidateQueries({ queryKey: ['profesores'] });
    void queryClient.invalidateQueries({ queryKey: ['alumnos'] });
  }

  return useMutation({
    mutationFn: deactivateProfesor,
    onSuccess: invalidateAffected,
    onError: (error) => {
      if (isProfesorStateError(error)) invalidateAffected();
    },
    retry: false,
  });
}
