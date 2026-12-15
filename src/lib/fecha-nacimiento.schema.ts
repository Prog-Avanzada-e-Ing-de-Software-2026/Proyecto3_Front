import { z } from 'zod';
import { isLocalDateNotAfterToday, parseDateDisplay } from './fechas-locales';

const DISPLAY_DATE = /^\d{2}\/\d{2}\/\d{4}$/;

/** Fecha de nacimiento visible dd/mm/yyyy; se transforma a ISO para el contrato. */
export const fechaNacimientoSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    if (!value || !DISPLAY_DATE.test(value)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Ingresá una fecha de nacimiento válida.',
      });
      return;
    }
    const iso = parseDateDisplay(value);
    if (!z.iso.date().safeParse(iso).success) {
      ctx.addIssue({
        code: 'custom',
        message: 'Ingresá una fecha de nacimiento válida.',
      });
      return;
    }
    if (!isLocalDateNotAfterToday(iso)) {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha de nacimiento no puede ser posterior a hoy.',
      });
    }
  })
  .transform((value) => parseDateDisplay(value));
