import { z } from 'zod';

export const fechaCalendarioSchema = z
  .string()
  .trim()
  .refine(
    (fecha) => !fecha || /^\d{2}\/\d{2}\/\d{4}$/.test(fecha),
    'Usá el formato dd/mm/aaaa.',
  )
  // Comparamos y enviamos días ISO, sin pasar por un Date que cambie de zona horaria.
  .transform((fecha) =>
    fecha.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1'),
  )
  .pipe(z.union([z.literal(''), z.iso.date('Ingresá una fecha válida.')]));

export const rangoFechasSchema = z
  .object({
    fechaDesde: fechaCalendarioSchema,
    fechaHasta: fechaCalendarioSchema,
  })
  .refine(
    ({ fechaDesde, fechaHasta }) =>
      !fechaDesde || !fechaHasta || fechaDesde <= fechaHasta,
    {
      path: ['fechaHasta'],
      message: 'Hasta tiene que ser igual o posterior a Desde.',
    },
  );

export type RangoFechasFields = z.infer<typeof rangoFechasSchema>;

export const rangoFechasRequeridoSchema = rangoFechasSchema
  .refine(({ fechaDesde }) => Boolean(fechaDesde), {
    path: ['fechaDesde'],
    message: 'Ingresá la fecha desde.',
  })
  .refine(({ fechaHasta }) => Boolean(fechaHasta), {
    path: ['fechaHasta'],
    message: 'Ingresá la fecha hasta.',
  });

export interface RangoFechas {
  fechaDesde?: string;
  fechaHasta?: string;
}
