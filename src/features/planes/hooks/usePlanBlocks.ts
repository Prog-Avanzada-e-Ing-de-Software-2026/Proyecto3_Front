import { useState } from 'react';
import type { UseFieldArrayReturn, UseFormSetValue } from 'react-hook-form';
import type { PlanFormValues } from '../schemas/plan.schema';
import type { Ejercicio } from '../types';

interface UsePlanBlocksArgs {
  movilidadActual: readonly Ejercicio[];
  coreActual: readonly Ejercicio[];
  diasActual: readonly { fuerza: Ejercicio[] }[];
  movilidad: UseFieldArrayReturn<PlanFormValues, 'movilidad', 'key'>;
  core: UseFieldArrayReturn<PlanFormValues, 'core', 'key'>;
  setValue: UseFormSetValue<PlanFormValues>;
}

export function usePlanBlocks({
  movilidadActual,
  coreActual,
  diasActual,
  movilidad,
  core,
  setValue,
}: UsePlanBlocksArgs) {
  const [duplicado, setDuplicado] = useState<{
    clave: string;
    mensaje: string;
  } | null>(null);

  function idsDeMovilidadYCore(): Set<number> {
    return new Set(
      [...movilidadActual, ...coreActual].map((ejercicio) => ejercicio.id),
    );
  }

  function idsEnBloquesCompartidos(): Set<number> {
    return new Set([
      ...idsDeMovilidadYCore(),
      ...diasActual.flatMap((dia) =>
        dia.fuerza.map((ejercicio) => ejercicio.id),
      ),
    ]);
  }

  function agregarMovilidad(ejercicio: Ejercicio) {
    if (idsEnBloquesCompartidos().has(ejercicio.id)) {
      setDuplicado({
        clave: 'movilidad',
        mensaje:
          'Ese ejercicio ya está incluido en movilidad, core o la fuerza de un día.',
      });
      return;
    }
    movilidad.append(ejercicio);
    setDuplicado(null);
  }

  function agregarCore(ejercicio: Ejercicio) {
    if (idsEnBloquesCompartidos().has(ejercicio.id)) {
      setDuplicado({
        clave: 'core',
        mensaje:
          'Ese ejercicio ya está incluido en movilidad, core o la fuerza de un día.',
      });
      return;
    }
    core.append(ejercicio);
    setDuplicado(null);
  }

  function agregarEjercicioAlDia(indice: number, ejercicio: Ejercicio) {
    const dia = diasActual[indice];
    const prohibidos = new Set([
      ...idsDeMovilidadYCore(),
      ...(dia?.fuerza ?? []).map((item) => item.id),
    ]);
    if (prohibidos.has(ejercicio.id)) {
      setDuplicado({
        clave: `dia-${indice}`,
        mensaje: `Ese ejercicio ya está incluido en el día ${indice + 1}.`,
      });
      return;
    }
    setValue(`dias.${indice}.fuerza`, [...(dia?.fuerza ?? []), ejercicio], {
      shouldValidate: true,
    });
    setDuplicado(null);
  }

  function quitarEjercicioDelDia(indiceDia: number, indiceEjercicio: number) {
    const fuerza = diasActual[indiceDia]?.fuerza ?? [];
    setValue(
      `dias.${indiceDia}.fuerza`,
      fuerza.filter((_, indice) => indice !== indiceEjercicio),
      { shouldValidate: true },
    );
  }

  function moverEjercicioDelDia(
    indiceDia: number,
    desde: number,
    hasta: number,
  ) {
    const fuerza = [...(diasActual[indiceDia]?.fuerza ?? [])];
    if (
      desde < 0 ||
      desde >= fuerza.length ||
      hasta < 0 ||
      hasta >= fuerza.length ||
      desde === hasta
    ) {
      return;
    }
    const [movido] = fuerza.splice(desde, 1);
    if (movido === undefined) return;
    fuerza.splice(hasta, 0, movido);
    setValue(`dias.${indiceDia}.fuerza`, fuerza, { shouldValidate: true });
  }

  return {
    duplicado,
    agregarMovilidad,
    agregarCore,
    agregarEjercicioAlDia,
    quitarEjercicioDelDia,
    moverEjercicioDelDia,
  };
}
