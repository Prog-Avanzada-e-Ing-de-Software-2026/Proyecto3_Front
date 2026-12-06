import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UseFieldArrayReturn, UseFormSetValue } from 'react-hook-form';
import type { PlanFormValues } from '../schemas/plan.schema';
import type { Ejercicio } from '../types';
import { usePlanBlocks } from './usePlanBlocks';

const sentadilla: Ejercicio = {
  id: 1,
  nombre: 'Sentadilla',
  categoria: 'Fuerza',
  material: null,
  unidad: 'Repeticiones',
  descripcion: null,
  foto: null,
};

function fieldArray<T extends 'movilidad' | 'core'>(campo: T) {
  return {
    append: vi.fn<(ejercicio: Ejercicio) => void>(),
    remove: vi.fn<(indice: number) => void>(),
    move: vi.fn<(desde: number, hasta: number) => void>(),
    campo,
  } as unknown as UseFieldArrayReturn<PlanFormValues, T, 'key'>;
}

describe('usePlanBlocks', () => {
  it('[RN-05] rechaza agregar a movilidad un ejercicio que ya está en la fuerza de un día', () => {
    const movilidad = fieldArray('movilidad');
    const core = fieldArray('core');
    const setValue = vi.fn<
      () => void
    >() as unknown as UseFormSetValue<PlanFormValues>;
    const { result } = renderHook(() =>
      usePlanBlocks({
        movilidadActual: [],
        coreActual: [],
        diasActual: [{ fuerza: [sentadilla] }],
        movilidad,
        core,
        setValue,
      }),
    );

    act(() => result.current.agregarMovilidad(sentadilla));

    expect(movilidad.append).not.toHaveBeenCalled();
    expect(result.current.duplicado).toEqual({
      clave: 'movilidad',
      mensaje:
        'Ese ejercicio ya está incluido en movilidad, core o la fuerza de un día.',
    });
  });
});
