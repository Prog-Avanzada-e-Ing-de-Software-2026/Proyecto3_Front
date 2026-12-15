import { z } from 'zod';
import { isDateTimeNotAfterNow } from '../../../lib/fechas-locales';
import { fechaNacimientoSchema } from '../../../lib/fecha-nacimiento.schema';
import { telefonoSchema } from '../../../lib/telefono.schema';

export const profesorFormSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá el nombre.'),
  numeroDocumento: z
    .string()
    .trim()
    .regex(/^\d{7,8}$/, 'Ingresá un DNI de 7 u 8 dígitos sin separadores.'),
  numeroTelefono: telefonoSchema,
  fechaNacimiento: fechaNacimientoSchema,
  email: z.string().trim().pipe(z.email('Ingresá un email válido.')),
  fechaIngreso: z
    .union([
      z.literal(''),
      z.iso.datetime({
        local: true,
        precision: -1,
        error: 'Ingresá una fecha y hora de ingreso válidas.',
      }),
    ])
    .pipe(
      z
        .string()
        .refine(
          (value) => !value || isDateTimeNotAfterNow(value),
          'La fecha de ingreso no puede ser posterior al momento actual.',
        ),
    )
    .transform((value) => (value ? new Date(value).toISOString() : undefined)),
});

export type ProfesorFormFields = z.input<typeof profesorFormSchema>;
export type ProfesorFormValues = z.output<typeof profesorFormSchema>;
