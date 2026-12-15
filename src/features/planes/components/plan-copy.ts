import {
  prescripcionPorDefecto,
  type PlanFormValues,
} from '../schemas/plan.schema';
import { formatDateDisplay } from '../../../lib/fechas-locales';
import type { Ejercicio, EjercicioDelPlanDetalle, PlanDetalle } from '../types';

export function valoresIniciales(alumnoId: number): PlanFormValues {
  return {
    fechaDesde: '',
    cantidadSemanas: 4,
    alumnoId,
    objetivoId: 0,
    comentario: '',
    movilidad: [],
    core: [],
    dias: [{ fuerza: [] }],
    prescripcionesSemanales: Array.from({ length: 4 }, () => ({
      ...prescripcionPorDefecto,
    })),
  };
}

function aEjercicio(detalle: EjercicioDelPlanDetalle): Ejercicio {
  return {
    id: detalle.ejercicioId,
    nombre: detalle.nombre,
    categoria: '',
    material: null,
    unidad: '',
    descripcion: null,
    foto: detalle.foto,
  };
}

export function valoresDesdePlan(
  plan: PlanDetalle,
  opciones: { modoEdicion?: boolean; alumnoId: number },
): PlanFormValues {
  const prescripciones = plan.prescripcionesSemanales.map((prescripcion) => ({
    series: prescripcion.series,
    cantidadObjetivo: prescripcion.cantidadObjetivo,
    rir: prescripcion.rir ?? prescripcionPorDefecto.rir,
    segundosDeDescanso:
      prescripcion.segundosDeDescanso ??
      prescripcionPorDefecto.segundosDeDescanso,
  }));

  return {
    fechaDesde: opciones.modoEdicion ? formatDateDisplay(plan.fechaDesde) : '',
    cantidadSemanas: prescripciones.length || 4,
    alumnoId: opciones.alumnoId,
    objetivoId: plan.objetivo.id,
    comentario: plan.comentario ?? '',
    movilidad: plan.movilidad.map(aEjercicio),
    core: plan.core.map(aEjercicio),
    dias: plan.dias.length
      ? plan.dias.map((dia) => ({
          ...(opciones.modoEdicion === true ? { diaId: dia.id } : {}),
          fuerza: dia.ejercicios.map(aEjercicio),
        }))
      : [{ fuerza: [] }],
    prescripcionesSemanales: prescripciones.length
      ? prescripciones
      : Array.from({ length: 4 }, () => ({ ...prescripcionPorDefecto })),
  };
}
