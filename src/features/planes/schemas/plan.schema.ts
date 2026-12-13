import { z } from 'zod';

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

export const planFormSchema = z
  .object({
    fechaDesde: z
      .string()
      .min(1, 'Elegí la fecha de inicio.')
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        'La fecha de inicio debe tener el formato AAAA-MM-DD.',
      ),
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

export type PlanFormValues = z.infer<typeof planFormSchema>;
export type PrescripcionFormValue = z.infer<typeof prescripcionFormSchema>;
