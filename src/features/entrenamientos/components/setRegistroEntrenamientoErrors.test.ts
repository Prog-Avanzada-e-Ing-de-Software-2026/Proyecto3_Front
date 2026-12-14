import { expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { setRegistroEntrenamientoErrors } from './setRegistroEntrenamientoErrors';

it.each([
  ['PESO_SERIE_INVALIDO', /peso de las series/],
  ['CANTIDAD_SERIE_INVALIDA', /cantidad de las series/],
  ['EJERCICIO_REPETIDO', /Quitá el ejercicio repetido/],
  ['ERROR_DESCONOCIDO', /Revisá los datos del entrenamiento/],
])(
  'muestra una explicación para el 400 sin campos con código %s',
  (code, message) => {
    const setError =
      vi.fn<Parameters<typeof setRegistroEntrenamientoErrors>[2]>();
    setRegistroEntrenamientoErrors(
      new ApiError('Error', 400, { code }),
      [],
      setError,
    );
    expect(setError).toHaveBeenCalledExactlyOnceWith('root.server', {
      type: 'server',
      message: expect.stringMatching(message),
    });
  },
);
