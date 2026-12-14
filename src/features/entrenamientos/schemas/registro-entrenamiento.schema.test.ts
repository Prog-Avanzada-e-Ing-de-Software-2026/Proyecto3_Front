import { describe, expect, it } from 'vitest';
import { registroEntrenamientoSchema } from './registro-entrenamiento.schema';

function validateSerie(cantidad: string, peso: string) {
  return registroEntrenamientoSchema.safeParse({
    ejercicios: [
      {
        ejercicioId: 9,
        nombre: 'Sentadilla',
        foto: null,
        series: [{ cantidad, peso }],
      },
    ],
    comentario: '',
  });
}

describe('Límites de las series de un entrenamiento', () => {
  it.each(['', '0', '0.29', '9999.99'])(
    'acepta el peso "%s" en el rango del contrato',
    (peso) => {
      expect(validateSerie('2147483647', peso).success).toBe(true);
    },
  );

  it.each([
    ['2147483648', '0', 'cantidad'],
    ['1', '10000', 'peso'],
    ['1', '75.555', 'peso'],
  ])(
    'rechaza cantidad %s y peso %s en el campo %s',
    (cantidad, peso, campo) => {
      const result = validateSerie(cantidad, peso);
      expect(result.error?.issues[0]?.path).toEqual([
        'ejercicios',
        0,
        'series',
        0,
        campo,
      ]);
    },
  );
});
