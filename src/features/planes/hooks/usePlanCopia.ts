import { useEffect, useRef } from 'react';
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
  // `aplicada` guarda el último origen precargado. Elegir «desde cero» lo
  // limpia, así volver a elegir el mismo plan (o uno nuevo) lo precarga otra vez.
  const aplicada = useRef<number | null>(null);

  useEffect(() => {
    if (copiaPlanId === undefined) {
      aplicada.current = null;
      return;
    }
    if (!consulta.data || aplicada.current === copiaPlanId) return;
    form.reset(
      valoresDesdePlan(consulta.data, {
        alumnoId: form.getValues('alumnoId'),
      }),
    );
    setDiaActivo(0);
    aplicada.current = copiaPlanId;
  }, [copiaPlanId, consulta.data, form, setDiaActivo]);

  const cargando = copiaPlanId !== undefined && consulta.isLoading;
  const error = copiaPlanId !== undefined && consulta.isError;
  const copia =
    copiaPlanId !== undefined && consulta.data
      ? {
          numeroPlan: consulta.data.numeroPlan,
          objetivo: consulta.data.objetivo.nombre,
        }
      : undefined;

  function empezarDesdeCero() {
    aplicada.current = null;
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
