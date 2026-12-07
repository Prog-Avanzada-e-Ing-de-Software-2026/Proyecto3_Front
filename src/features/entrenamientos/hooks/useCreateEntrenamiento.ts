import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEntrenamiento } from '../api/entrenamientos.service';

export function useCreateEntrenamiento(alumnoId: number) {
  const client = useQueryClient();

  return useMutation({
    mutationFn: createEntrenamiento,
    // El primer argumento (_) es la respuesta del POST y acá se ignora.
    // Del segundo argumento, la solicitud enviada, usamos los ejercicios para refrescar su última carga.
    onSuccess: (_, { ejercicios }) => {
      void client.invalidateQueries({
        queryKey: ['entrenamientos', 'historial', alumnoId],
      });
      for (const { ejercicioId } of ejercicios) {
        void client.invalidateQueries({
          queryKey: ['entrenamientos', 'ultima-carga', ejercicioId],
        });
      }
    },
  });
}
