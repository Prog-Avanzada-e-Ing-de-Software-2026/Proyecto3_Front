import { useRef, useState } from 'react';
import type { Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../../lib/apiError';
import type { PlanRegistrado } from '../types';
import type { PlanFormValues } from '../schemas/plan.schema';
import { useCreatePlan } from './useCreatePlan';

const MENSAJES_CONFLICTO: Record<string, string> = {
  PLAN_SOLAPADO:
    'El período del plan se solapa con otro plan vigente del alumno.',
  ALUMNO_NO_ACTIVO:
    'El alumno está dado de baja; no se le puede asignar un plan.',
};

const CAMPOS_CONOCIDOS = new Set([
  'fechaDesde',
  'cantidadSemanas',
  'objetivoId',
  'comentario',
  'movilidad',
  'core',
  'dias',
  'prescripcionesSemanales',
]);

export function usePlanSubmit(setError: UseFormSetError<PlanFormValues>) {
  const crear = useCreatePlan();
  const enviando = useRef(false);
  const [registrado, setRegistrado] = useState<PlanRegistrado | null>(null);

  function aplicarErrorDeServidor(campo: string, mensaje: string) {
    const raiz = campo.split('.')[0];
    if (CAMPOS_CONOCIDOS.has(raiz)) {
      setError(campo as Path<PlanFormValues>, { message: mensaje });
    } else {
      setError('root', { message: mensaje });
    }
  }

  async function submit(values: PlanFormValues) {
    if (enviando.current) return;
    enviando.current = true;
    try {
      const comentario = values.comentario?.trim();
      const plan = await crear.mutateAsync({
        fechaDesde: values.fechaDesde,
        cantidadSemanas: values.cantidadSemanas,
        alumnoId: values.alumnoId,
        objetivoId: values.objetivoId,
        ...(comentario ? { comentario } : {}),
        movilidad: values.movilidad.map((ejercicio) => ejercicio.id),
        core: values.core.map((ejercicio) => ejercicio.id),
        dias: values.dias.map((dia) => ({
          fuerza: dia.fuerza.map((ejercicio) => ejercicio.id),
        })),
        prescripcionesSemanales: values.prescripcionesSemanales.map(
          (prescripcion) => ({ ...prescripcion }),
        ),
      });
      setRegistrado(plan);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError('root', {
          message: 'No se pudo registrar el plan. Intentá nuevamente.',
        });
        return;
      }
      if (error.status === 400) {
        if (error.details.length === 0) {
          setError('root', {
            message: 'Revisá los datos del plan e intentá nuevamente.',
          });
        } else {
          for (const detalle of error.details) {
            aplicarErrorDeServidor(detalle.campo, detalle.mensaje);
          }
          setError('root', { message: 'Revisá los campos marcados.' });
        }
      } else if (error.status === 409) {
        setError('root', {
          message:
            MENSAJES_CONFLICTO[error.code ?? ''] ??
            'No se pudo registrar el plan por un conflicto. Revisá los datos e intentá nuevamente.',
        });
      } else if (error.status === 403) {
        setError('root', {
          message: 'No podés registrar un plan para este alumno.',
        });
      } else if (error.kind === 'network' || error.kind === 'timeout') {
        setError('root', {
          message:
            'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.',
        });
      } else {
        setError('root', {
          message: 'No se pudo registrar el plan. Intentá nuevamente.',
        });
      }
    } finally {
      enviando.current = false;
      crear.reset();
    }
  }

  return { submit, isPending: crear.isPending, registrado };
}
