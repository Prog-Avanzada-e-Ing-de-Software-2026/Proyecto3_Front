import { useRef, useState } from 'react';
import type { Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../../lib/apiError';
import type { PlanDetalle } from '../types';
import type { PlanFormValues } from '../schemas/plan.schema';
import { useCreatePlan } from './useCreatePlan';
import { useUpdatePlan } from './useUpdatePlan';

const MENSAJES_CONFLICTO_ALTA: Record<string, string> = {
  PLAN_SOLAPADO:
    'El período del plan se solapa con otro plan vigente del alumno.',
  ALUMNO_NO_ACTIVO:
    'El alumno está dado de baja; no se le puede asignar un plan.',
};

const MENSAJES_CONFLICTO_EDICION: Record<string, string> = {
  PLAN_SOLAPADO:
    'El período del plan se solapa con otro plan vigente del alumno.',
  PLAN_FINALIZADO: 'El plan ya está finalizado y no puede modificarse.',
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

export interface UsePlanSubmitOptions {
  planId?: number;
  onSuccess?: () => void;
}

export function usePlanSubmit(
  setError: UseFormSetError<PlanFormValues>,
  options: UsePlanSubmitOptions = {},
) {
  const crear = useCreatePlan();
  const actualizar = useUpdatePlan();
  const enviando = useRef(false);
  const [registrado, setRegistrado] = useState<PlanDetalle | null>(null);
  const esEdicion = options.planId !== undefined;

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
      const movilidad = values.movilidad.map((ejercicio) => ejercicio.id);
      const core = values.core.map((ejercicio) => ejercicio.id);
      const dias = values.dias.map((dia) => ({
        ...(dia.diaId !== undefined ? { id: dia.diaId } : {}),
        fuerza: dia.fuerza.map((ejercicio) => ejercicio.id),
      }));
      const prescripcionesSemanales = values.prescripcionesSemanales.map(
        (prescripcion) => ({ ...prescripcion }),
      );

      const plan = esEdicion
        ? await actualizar.mutateAsync({
            planId: options.planId!,
            body: {
              fechaDesde: values.fechaDesde,
              cantidadSemanas: values.cantidadSemanas,
              objetivoId: values.objetivoId,
              ...(comentario ? { comentario } : {}),
              movilidad,
              core,
              dias,
              prescripcionesSemanales,
            },
          })
        : await crear.mutateAsync({
            fechaDesde: values.fechaDesde,
            cantidadSemanas: values.cantidadSemanas,
            alumnoId: values.alumnoId,
            objetivoId: values.objetivoId,
            ...(comentario ? { comentario } : {}),
            movilidad,
            core,
            dias: dias.map(({ fuerza }) => ({ fuerza })),
            prescripcionesSemanales,
          });
      setRegistrado(plan);
      options.onSuccess?.();
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError('root', {
          message: esEdicion
            ? 'No se pudo modificar el plan. Intentá nuevamente.'
            : 'No se pudo registrar el plan. Intentá nuevamente.',
        });
        return;
      }
      if (error.status === 400) {
        if (error.details.length === 0) {
          setError('root', {
            message: esEdicion
              ? 'Revisá los datos del plan e intentá nuevamente.'
              : 'Revisá los datos del plan e intentá nuevamente.',
          });
        } else {
          for (const detalle of error.details) {
            aplicarErrorDeServidor(detalle.campo, detalle.mensaje);
          }
          setError('root', { message: 'Revisá los campos marcados.' });
        }
      } else if (error.status === 409) {
        const mensajes = esEdicion
          ? MENSAJES_CONFLICTO_EDICION
          : MENSAJES_CONFLICTO_ALTA;
        setError('root', {
          message:
            mensajes[error.code ?? ''] ??
            (esEdicion
              ? 'No se pudo modificar el plan por un conflicto. Revisá los datos e intentá nuevamente.'
              : 'No se pudo registrar el plan por un conflicto. Revisá los datos e intentá nuevamente.'),
        });
      } else if (error.status === 403) {
        setError('root', {
          message: esEdicion
            ? 'No tenés acceso para modificar este plan.'
            : 'No podés registrar un plan para este alumno.',
        });
      } else if (error.status === 404) {
        setError('root', {
          message: 'El plan ya no está disponible.',
        });
      } else if (error.kind === 'network' || error.kind === 'timeout') {
        setError('root', {
          message: esEdicion
            ? 'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.'
            : 'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.',
        });
      } else {
        setError('root', {
          message: esEdicion
            ? 'No se pudo modificar el plan. Intentá nuevamente.'
            : 'No se pudo registrar el plan. Intentá nuevamente.',
        });
      }
    } finally {
      enviando.current = false;
      crear.reset();
      actualizar.reset();
    }
  }

  return {
    submit,
    isPending: crear.isPending || actualizar.isPending,
    registrado,
  };
}
