import { z } from 'zod';

export const requestRestauracionSchema = z.object({
  email: z
    .string()
    .min(1, 'Ingresá tu correo electrónico.')
    .max(254, 'El correo no puede superar los 254 caracteres.')
    .pipe(z.email('Ingresá un correo electrónico válido.')),
});

export const confirmRestauracionSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    confirmation: z.string(),
  })
  .refine(({ newPassword, confirmation }) => newPassword === confirmation, {
    path: ['confirmation'],
    message: 'Las contraseñas no coinciden.',
  });
