import type { UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../../lib/apiError';
import type { RegistroEntrenamientoInput } from '../schemas/registro-entrenamiento.schema';
import type { CrearEntrenamientoRequest } from '../types';

const semanticMessages = new Map([
  [
    'PESO_SERIE_INVALIDO',
    'Revisá el peso de las series. Debe estar entre 0 y 9999,99 y tener hasta dos decimales.',
  ],
  [
    'CANTIDAD_SERIE_INVALIDA',
    'Revisá la cantidad de las series. Debe ser un entero entre 1 y 2147483647.',
  ],
  [
    'EJERCICIO_REPETIDO',
    'Quitá el ejercicio repetido antes de registrar el entrenamiento.',
  ],
]);

function saveErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 400) {
      const message =
        error.details.length === 0 && error.code
          ? semanticMessages.get(error.code)
          : undefined;
      return message ?? 'Revisá los datos del entrenamiento.';
    }
    if (error.status === 401) return 'Tu sesión ya no está disponible.';
    if (error.status === 403)
      return 'No tenés acceso al registro de entrenamientos.';
    if (error.status === 404 && error.code === 'EJERCICIO_NO_ENCONTRADO') {
      return 'Un ejercicio dejó de estar disponible. Revisá la selección.';
    }
    if (error.status === 409 && error.code === 'PLAN_VIGENTE_NO_ENCONTRADO') {
      return 'El plan dejó de estar vigente para finalizar el entrenamiento.';
    }
  }
  return 'El guardado no está disponible en este momento. Conservamos lo que cargaste.';
}

// Registra el error del guardado en React Hook Form para que el alumno pueda corregirlo.
// setError es la función del formulario. Su tipo conoce nombres como comentario y ejercicios.
export function setRegistroEntrenamientoErrors(
  error: unknown,
  ejercicios: CrearEntrenamientoRequest['ejercicios'],
  setError: UseFormSetError<RegistroEntrenamientoInput>,
) {
  if (error instanceof ApiError && error.status === 400) {
    for (const { campo, mensaje: message } of error.details) {
      // Convierte ejercicios[0].series[0].peso a ejercicios.0.series.0.peso.
      const path = campo.replace(/\[(\d+)\]/g, '.$1');
      const serieField =
        /^ejercicios\.(\d+)\.series\.(\d+)\.(cantidad|peso)$/.exec(path);
      if (path === 'comentario') {
        setError(path, { type: 'server', message });
      } else if (serieField) {
        const exerciseIndex = Number(serieField[1]);
        const seriesIndex = Number(serieField[2]);
        const key = serieField[3] === 'cantidad' ? 'cantidad' : 'peso';
        if (ejercicios[exerciseIndex]?.series[seriesIndex]) {
          setError(`ejercicios.${exerciseIndex}.series.${seriesIndex}.${key}`, {
            type: 'server',
            message,
          });
        }
      }
    }
  }
  // root.server guarda el aviso general que se muestra debajo del formulario.
  setError('root.server', { type: 'server', message: saveErrorMessage(error) });
}
