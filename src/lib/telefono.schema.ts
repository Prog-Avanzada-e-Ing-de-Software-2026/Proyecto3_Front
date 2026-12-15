import { z } from 'zod';

export const TELEFONO_REGEX =
  /^\+?(?=(?:[ ()-]*[0-9]){7,15}[ ()-]*$)(?:[0-9]|\([0-9]+\))(?:[ -]*(?:[0-9]|\([0-9]+\)))*$/;

export const telefonoSchema = z
  .string()
  .trim()
  .regex(
    TELEFONO_REGEX,
    'Ingresá un teléfono de 7 a 15 dígitos con un formato válido.',
  );
