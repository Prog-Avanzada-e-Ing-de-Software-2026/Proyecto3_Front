import { useCallback, useRef } from 'react';
import type { ChangeEvent, FocusEvent } from 'react';

export const FECHA_INGRESO_INCOMPLETA =
  'Completá la fecha y la hora de ingreso o dejá el campo vacío.';

interface FechaIngresoCompletaOptions {
  onIncompleta: () => void;
  onValida: () => void;
}

export interface FechaIngresoCompleta {
  setRef: (node: HTMLInputElement | null) => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
  validate: () => boolean;
}

/**
 * Detecta entradas parciales en un input datetime-local. El navegador descarta
 * el valor incompleto y expone badInput, por lo que no alcanza con validar el
 * string vacío del esquema.
 */
export function useFechaIngresoCompleta({
  onIncompleta,
  onValida,
}: FechaIngresoCompletaOptions): FechaIngresoCompleta {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setRef = useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
  }, []);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    if (!event.currentTarget.validity.badInput) onValida();
  }

  function onBlur(event: FocusEvent<HTMLInputElement>) {
    if (event.currentTarget.validity.badInput) onIncompleta();
  }

  function validate() {
    if (!inputRef.current?.validity.badInput) return true;
    onIncompleta();
    return false;
  }

  return { setRef, onChange, onBlur, validate };
}
