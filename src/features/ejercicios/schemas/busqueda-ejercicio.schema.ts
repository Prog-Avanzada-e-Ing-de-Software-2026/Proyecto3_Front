import { z } from 'zod';

export const busquedaEjercicioSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá un nombre para buscar.'),
});

export type BusquedaEjercicio = z.infer<typeof busquedaEjercicioSchema>;
