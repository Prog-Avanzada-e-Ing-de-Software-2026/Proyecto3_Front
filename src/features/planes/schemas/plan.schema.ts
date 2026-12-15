import { z } from 'zod';
import {
  getLocalDateValue,
  parseDateDisplay,
} from '../../../lib/fechas-locales';

// El formulario conserva el ejercicio elegido con nombre y foto para mostrarlo
// sin volver al catálogo; el alta lo reduce a su identificador.
const ejerciciosSeleccionadosSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string(),
  categoria: z.string(),
  material: z.string().nullable(),
  unidad: z.string(),
  descripcion: z.string().nullable(),
  foto: z.string().nullable(),
});

export const prescripcionFormSchema = z.object({
  series: z
    .number('Ingresá las series.')
    .int('Las series deben ser un número entero.')
    .min(1, 'Las series deben ser mayores o iguales a 1.'),
  cantidadObjetivo: z
    .number('Ingresá la cantidad objetivo.')
    .int('La cantidad objetivo debe ser un número entero.')
    .min(1, 'La cantidad objetivo debe ser mayor o igual a 1.'),
  rir: z
    .number('Ingresá el RIR.')
    .int('El RIR debe ser un número entero.')
    .min(0, 'El RIR debe ser mayor o igual a 0.'),
  segundosDeDescanso: z
    .number('Ingresá el descanso.')
    .int('El descanso debe ser un número entero.')
    .min(0, 'El descanso debe ser mayor o igual a 0.'),
});

export const prescripcionPorDefecto = {
  series: 3,
  cantidadObjetivo: 10,
  rir: 2,
  segundosDeDescanso: 90,
} satisfies z.infer<typeof prescripcionFormSchema>;

const DISPLAY_DATE = /^\d{2}\/\d{2}\/\d{4}$/;

function crearFechaDesdeSchema(fechaDesdeOriginal?: string) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({
          code: 'custom',
          message: 'Elegí la fecha de inicio.',
        });
        return;
      }
      if (!DISPLAY_DATE.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Usá el formato dd/mm/aaaa.',
        });
        return;
      }
      const iso = parseDateDisplay(value);
      if (!z.iso.date().safeParse(iso).success) {
        ctx.addIssue({
          code: 'custom',
          message: 'Ingresá una fecha válida.',
        });
        return;
      }
      if (iso !== fechaDesdeOriginal && iso < getLocalDateValue()) {
        ctx.addIssue({
          code: 'custom',
          message: 'La fecha de inicio no puede ser anterior a hoy.',
        });
      }
    })
    .transform((value) => parseDateDisplay(value));
}

function crearPlanSchema(fechaDesdeOriginal?: string) {
  return z
    .object({
      fechaDesde: crearFechaDesdeSchema(fechaDesdeOriginal),
      cantidadSemanas: z
        .number('Ingresá la cantidad de semanas.')
        .int('La cantidad de semanas debe ser un número entero.')
        .min(4, 'La cantidad de semanas debe ser mayor o igual a 4.')
        .max(12, 'La cantidad de semanas debe ser menor o igual a 12.'),
      alumnoId: z
        .number('Elegí un alumno.')
        .int('El alumno debe ser un identificador entero.')
        .min(1, 'Elegí un alumno.'),
      objetivoId: z
        .number('Elegí un objetivo.')
        .int('El objetivo debe ser un identificador entero.')
        .min(1, 'Elegí un objetivo.'),
      comentario: z
        .string()
        .max(1000, 'El comentario debe tener 1000 caracteres como máximo.')
        .optional(),
      movilidad: z
        .array(ejerciciosSeleccionadosSchema)
        .min(1, 'Agregá al menos un ejercicio de movilidad.'),
      core: z
        .array(ejerciciosSeleccionadosSchema)
        .min(1, 'Agregá al menos un ejercicio de core.'),
      dias: z
        .array(
          z.object({
            diaId: z.number().int().positive().optional(),
            fuerza: z
              .array(ejerciciosSeleccionadosSchema)
              .min(1, 'Cada día necesita al menos un ejercicio de fuerza.'),
          }),
        )
        .min(1, 'Agregá al menos un día de fuerza.')
        .max(5, 'El plan admite hasta 5 días de fuerza.'),
      prescripcionesSemanales: z
        .array(prescripcionFormSchema)
        .min(4, 'El plan necesita al menos 4 prescripciones semanales.')
        .max(12, 'El plan admite hasta 12 prescripciones semanales.'),
    })
    .superRefine((datos, contexto) => {
      if (datos.prescripcionesSemanales.length !== datos.cantidadSemanas) {
        contexto.addIssue({
          code: 'custom',
          path: ['prescripcionesSemanales'],
          message: 'Debe haber exactamente una prescripción por semana.',
        });
      }
    });
}

export const planFormSchema = crearPlanSchema();

export function crearPlanFormSchemaParaEdicion(fechaDesdeOriginal: string) {
  return crearPlanSchema(fechaDesdeOriginal);
}

export type PlanFormValues = z.infer<typeof planFormSchema>;
export type PrescripcionFormValue = z.infer<typeof prescripcionFormSchema>;
