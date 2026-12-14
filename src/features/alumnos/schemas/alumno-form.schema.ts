import { z } from 'zod';
import {
  isDateTimeNotAfterNow,
  isLocalDateNotAfterToday,
} from '../../../lib/fechas-locales';

const TELEFONO_REGEX =
  /^\+?(?=(?:[ ()-]*[0-9]){7,15}[ ()-]*$)(?:[0-9]|\([0-9]+\))(?:[ -]*(?:[0-9]|\([0-9]+\)))*$/;

const datosSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá el nombre.'),
  numeroDocumento: z
    .string()
    .trim()
    .regex(/^\d{7,8}$/, 'Ingresá un DNI de 7 u 8 dígitos sin separadores.'),
  numeroTelefono: z
    .string()
    .trim()
    .regex(
      TELEFONO_REGEX,
      'Ingresá un teléfono de 7 a 15 dígitos con un formato válido.',
    ),
  fechaNacimiento: z.iso
    .date('Ingresá una fecha de nacimiento válida.')
    .pipe(
      z
        .string()
        .refine(
          isLocalDateNotAfterToday,
          'La fecha de nacimiento no puede ser posterior a hoy.',
        ),
    ),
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
    ),
  observaciones: z
    .string()
    .optional()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : null;
    }),
  profesorId: z
    .number()
    .int('El profesor debe ser un identificador entero.')
    .min(1, 'Seleccioná un profesor activo.')
    .max(2_147_483_647, 'El profesor supera el identificador máximo admitido.')
    .optional(),
});

export const alumnoDatosSchema = datosSchema;
export const alumnoEditSchema = alumnoDatosSchema;

export const alumnoCreateSchema = datosSchema.refine(
  (data) => data.profesorId !== undefined,
  {
    path: ['profesorId'],
    message: 'Seleccioná un profesor activo.',
  },
);

export type AlumnoFormFields = z.input<typeof datosSchema>;
export type AlumnoFormValues = z.output<typeof datosSchema>;
