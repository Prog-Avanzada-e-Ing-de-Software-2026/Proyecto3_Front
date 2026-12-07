import { z } from 'zod';

// Los inputs entregan texto. Zod lo convierte a número antes de validar el rango.
const cantidad = z
  .string()
  .trim()
  .transform(Number)
  .pipe(
    z
      .number()
      .int('Ingresá una cantidad entera mayor o igual a 1.')
      .min(1, 'Ingresá una cantidad entera mayor o igual a 1.')
      .max(2_147_483_647, 'La cantidad admite hasta 2147483647.'),
  );

// Un peso vacío se convierte en undefined. El cero se conserva como valor válido.
const peso = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : Number(value)))
  .pipe(
    z
      .number()
      .min(0, 'Ingresá un peso mayor o igual a 0.')
      .max(9999.99, 'El peso admite hasta 9999,99.')
      // Misma comprobación de precisión que usa el backend para guardar una serie.
      .refine((value) => Number(value.toFixed(2)) === value, {
        message: 'El peso admite hasta dos decimales.',
      })
      .optional(),
  );

/**
 * Describe los datos que guarda el formulario de registro.
 * Al finalizar, React Hook Form los pasa a Zod mediante zodResolver.
 * Por ejemplo, una serie escrita como { cantidad: '8', peso: '' }
 * queda como { cantidad: 8, peso: undefined } si pasa la validación.
 * Después, finalize arma el POST con la forma de CrearEntrenamientoRequest.
 */
export const registroEntrenamientoSchema = z
  .object({
    ejercicios: z
      .array(
        z.object({
          ejercicioId: z.number().int().positive(),
          // El editor usa el nombre y la foto para mostrar el ejercicio.
          // Si el catálogo aporta una unidad, se muestra junto a «Cantidad».
          nombre: z.string(),
          foto: z.string().nullable(),
          unidad: z.string().optional(),
          series: z
            .array(z.object({ cantidad, peso }))
            .min(1, 'Agregá al menos una serie.'),
        }),
      )
      .min(1, 'Agregá al menos un ejercicio.'),
    comentario: z.string().trim(),
  })
  // refine aplica una regla a toda la lista. El Set cuenta los IDs únicos,
  // así que un conteo menor al total indica que hay un ejercicio repetido.
  .refine(
    ({ ejercicios }) =>
      new Set(ejercicios.map(({ ejercicioId }) => ejercicioId)).size ===
      ejercicios.length,
    {
      // La interfaz muestra el error junto a la lista de ejercicios.
      path: ['ejercicios'],
      message: 'Cada ejercicio se puede agregar una sola vez.',
    },
  );

// z.input infiere los datos que recibe Zod antes de aplicar las conversiones.
export type RegistroEntrenamientoInput = z.input<
  typeof registroEntrenamientoSchema
>;
// z.output infiere los datos que devuelve Zod después de validar y convertir.
// handleSubmit los entrega a finalize si el formulario es válido.
export type RegistroEntrenamiento = z.output<
  typeof registroEntrenamientoSchema
>;
/**
 * Datos que recibe addEjercicio al elegir un ejercicio.
 * Ejemplo: { ejercicioId: 9, nombre: 'Sentadilla', foto: null, unidad: 'repeticiones' }
 * [number] toma el tipo de un solo ejercicio de la lista del formulario.
 * Omit quita series de ese tipo. addEjercicio crea la primera serie vacía
 * cuando incorpora el ejercicio al formulario.
 */
export type EjercicioParaRegistrar = Omit<
  RegistroEntrenamientoInput['ejercicios'][number],
  'series'
>;
