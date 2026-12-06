import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { valoresDesdePlan, valoresIniciales } from '../components/plan-copy';
import type { PlanFormValues } from '../schemas/plan.schema';
import { usePlanById } from './usePlanById';

interface UsePlanCopiaArgs {
  copiaPlanId?: number;
  form: UseFormReturn<PlanFormValues>;
  setDiaActivo: Dispatch<SetStateAction<number>>;
}

export function usePlanCopia({
  copiaPlanId,
  form,
  setDiaActivo,
}: UsePlanCopiaArgs) {
  const consulta = usePlanById(copiaPlanId ?? 0);
  const [descartada, setDescartada] = useState(false);
  const aplicada = useRef<number | null>(null);

  useEffect(() => {
    if (!copiaPlanId || !consulta.data || descartada) return;
    if (aplicada.current === copiaPlanId) return;
    form.reset(valoresDesdePlan(consulta.data));
    setDiaActivo(0);
    aplicada.current = copiaPlanId;
  }, [copiaPlanId, consulta.data, descartada, form, setDiaActivo]);

  const cargando = Boolean(copiaPlanId) && consulta.isLoading && !descartada;
  const error = Boolean(copiaPlanId) && consulta.isError && !descartada;
  const copia =
    !descartada && consulta.data
      ? {
          numeroPlan: consulta.data.numeroPlan,
          objetivo: consulta.data.objetivo.nombre,
        }
      : undefined;

  function empezarDesdeCero() {
    setDescartada(true);
    form.reset(valoresIniciales(form.getValues('alumnoId')));
    setDiaActivo(0);
  }

  return {
    cargandoCopia: cargando,
    errorCopia: error,
    copia,
    empezarDesdeCero,
  };
}
