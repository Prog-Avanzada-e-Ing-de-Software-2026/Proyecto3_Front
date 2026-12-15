import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import {
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { valoresIniciales, valoresDesdePlan } from './plan-copy';
import { usePlanBlocks } from '../hooks/usePlanBlocks';
import { usePlanCopia } from '../hooks/usePlanCopia';
import { usePlanSubmit } from '../hooks/usePlanSubmit';
import {
  crearPlanFormSchemaParaEdicion,
  planFormSchema,
  prescripcionPorDefecto,
  type PlanFormValues,
} from '../schemas/plan.schema';
import type { AlumnoSeleccionable, PlanDetalle, PlanListado } from '../types';
import { AvisoSalidaPlan } from './AvisoSalidaPlan';
import { BloquesCompartidos } from './BloquesCompartidos';
import { DiasFuerzaEditor } from './DiasFuerzaEditor';
import { PlanBuilderHeader } from './PlanBuilderHeader';
import { PlanBuilderMessages } from './PlanBuilderMessages';
import { PlanBaseFields } from './PlanBaseFields';
import { PrescripcionesEditor } from './PrescripcionesEditor';

interface PlanBuilderFormProps {
  alumno: AlumnoSeleccionable;
  alumnos?: readonly AlumnoSeleccionable[];
  planes?: readonly PlanListado[];
  copiaPlanId?: number;
  onCancel?: () => void;
  initialPlan?: PlanDetalle;
  onGuardado?: (plan: PlanDetalle) => void;
  onSavingChange?: (saving: boolean) => void;
  onUnsavedChange?: (unsaved: boolean) => void;
  onAlumnoSeleccionadoChange?: (alumnoId: number) => void;
}

export function PlanBuilderForm({
  alumno,
  alumnos = [],
  planes = [],
  copiaPlanId: copiaPlanIdInicial,
  onCancel,
  initialPlan,
  onGuardado,
  onSavingChange,
  onUnsavedChange,
  onAlumnoSeleccionadoChange,
}: PlanBuilderFormProps) {
  const modoEdicion = initialPlan !== undefined;
  const [copiaPlanId, setCopiaPlanId] = useState<number | undefined>(
    copiaPlanIdInicial,
  );
  const valoresInicialesForm = modoEdicion
    ? valoresDesdePlan(initialPlan, {
        modoEdicion: true,
        alumnoId: initialPlan.alumno.id,
      })
    : valoresIniciales(alumno.id);
  const [lineaBase, setLineaBase] = useState(() =>
    JSON.stringify(valoresInicialesForm),
  );
  const [salidaPendiente, setSalidaPendiente] = useState(false);
  const [resolver] = useState(() =>
    zodResolver(
      initialPlan !== undefined
        ? crearPlanFormSchemaParaEdicion(initialPlan.fechaDesde)
        : planFormSchema,
    ),
  );
  const form = useForm<PlanFormValues>({
    resolver,
    defaultValues: valoresInicialesForm,
  });
  const {
    control,
    getValues,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = form;

  const movilidad = useFieldArray({
    control,
    name: 'movilidad',
    keyName: 'key',
  });
  const core = useFieldArray({ control, name: 'core', keyName: 'key' });
  const dias = useFieldArray({ control, name: 'dias', keyName: 'key' });
  const prescripciones = useFieldArray({
    control,
    name: 'prescripcionesSemanales',
    keyName: 'key',
  });

  const valoresActuales = useWatch({ control });
  const hayCambios =
    valoresActuales !== undefined &&
    JSON.stringify(valoresActuales) !== lineaBase;
  const semanas = useWatch({ control, name: 'cantidadSemanas' });
  const alumnoIdSeleccionado = useWatch({ control, name: 'alumnoId' });
  const movilidadActual = useWatch({ control, name: 'movilidad' }) ?? [];
  const coreActual = useWatch({ control, name: 'core' }) ?? [];
  const diasActual = useWatch({ control, name: 'dias' }) ?? [];
  const [diaActivo, setDiaActivo] = useState(0);
  const { cargandoCopia, errorCopia, copia, empezarDesdeCero } = usePlanCopia({
    copiaPlanId,
    form,
    setDiaActivo,
  });

  function cambiarCopia(id: number | undefined) {
    if (id === undefined) {
      setCopiaPlanId(undefined);
      empezarDesdeCero();
      return;
    }
    setCopiaPlanId(id);
  }

  useEffect(() => {
    // La copia hace `form.reset` en otro efecto; esperar a que el valor
    // observado y el del formulario coincidan evita truncar las prescripciones
    // del origen con el `cantidadSemanas` del render anterior.
    const semanasActuales = getValues('cantidadSemanas');
    if (
      semanasActuales !== semanas ||
      semanasActuales < 4 ||
      semanasActuales > 12
    ) {
      return;
    }
    const actuales = getValues('prescripcionesSemanales');
    if (actuales.length === semanasActuales) return;
    const nuevas = Array.from({ length: semanasActuales }, (_, indice) =>
      actuales[indice] ? actuales[indice] : { ...prescripcionPorDefecto },
    );
    prescripciones.replace(nuevas);
  }, [semanas, getValues, prescripciones]);

  function cambiarCantidadDias(cantidad: number) {
    const actuales = getValues('dias');
    const nuevas = Array.from({ length: cantidad }, (_, indice) =>
      actuales[indice] ? actuales[indice] : { fuerza: [] },
    );
    dias.replace(nuevas);
    setDiaActivo((actual) => Math.min(actual, cantidad - 1));
  }

  function agregarDia() {
    if (diasActual.length >= 5) return;
    dias.append({ fuerza: [] });
    setDiaActivo(diasActual.length);
  }

  const {
    duplicado,
    agregarMovilidad,
    agregarCore,
    agregarEjercicioAlDia,
    quitarEjercicioDelDia,
    moverEjercicioDelDia,
  } = usePlanBlocks({
    movilidadActual,
    coreActual,
    diasActual,
    movilidad,
    core,
    setValue,
  });
  const { submit, isPending, registrado } = usePlanSubmit(setError, {
    planId: initialPlan?.id,
    onSuccess: (plan) => {
      // Después de guardar, lo que quedó en el formulario pasa a ser la nueva
      // referencia: salir ya no pierde cambios sin guardar.
      setLineaBase(JSON.stringify(getValues()));
      onGuardado?.(plan);
    },
  });
  const alumnoSeleccionado =
    alumnos.find((item) => item.id === alumnoIdSeleccionado) ?? alumno;

  useEffect(() => {
    onSavingChange?.(isPending);
    return () => onSavingChange?.(false);
  }, [isPending, onSavingChange]);

  useEffect(() => {
    onUnsavedChange?.(hayCambios);
  }, [hayCambios, onUnsavedChange]);

  useEffect(() => {
    onAlumnoSeleccionadoChange?.(alumnoSeleccionado.id);
  }, [alumnoSeleccionado.id, onAlumnoSeleccionadoChange]);

  useEffect(
    () => () => {
      onUnsavedChange?.(false);
    },
    [onUnsavedChange],
  );

  function intentarCancelar() {
    if (onCancel === undefined) return;
    if (hayCambios) {
      setSalidaPendiente(true);
      return;
    }
    onCancel();
  }

  function descartarCambios() {
    setSalidaPendiente(false);
    onCancel?.();
  }

  return (
    <FormProvider {...form}>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        {salidaPendiente && (
          <AvisoSalidaPlan
            onSeguirEditando={() => setSalidaPendiente(false)}
            onSalir={descartarCambios}
          />
        )}

        <PlanBuilderHeader
          isPending={isPending}
          cargandoCopia={cargandoCopia}
          onCancel={onCancel === undefined ? undefined : intentarCancelar}
          titulo={modoEdicion ? 'Modificar plan' : 'Nuevo plan'}
          planes={planes}
          copiaPlanId={copiaPlanId}
          copia={copia}
          onCopiaChange={cambiarCopia}
          modoEdicion={modoEdicion}
        />

        <PlanBuilderMessages
          cargandoCopia={cargandoCopia}
          errorCopia={errorCopia}
          onEmpezarDesdeCero={() => cambiarCopia(undefined)}
          errorRoot={errors.root?.message}
          registrado={registrado}
          alumnoNombre={alumnoSeleccionado.nombre}
          modoEdicion={modoEdicion}
        />

        <PlanBaseFields
          alumno={alumno}
          alumnos={alumnos}
          diasCount={diasActual.length}
          onDiasChange={cambiarCantidadDias}
          modoEdicion={modoEdicion}
        />

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="grid content-start gap-4">
            <BloquesCompartidos
              movilidad={movilidadActual}
              core={coreActual}
              dias={diasActual}
              onAgregarMovilidad={agregarMovilidad}
              onQuitarMovilidad={(indice) => movilidad.remove(indice)}
              onMoverMovilidad={(desde, hasta) => movilidad.move(desde, hasta)}
              onAgregarCore={agregarCore}
              onQuitarCore={(indice) => core.remove(indice)}
              onMoverCore={(desde, hasta) => core.move(desde, hasta)}
              duplicado={duplicado}
              errorMovilidad={errors.movilidad?.message}
              errorCore={errors.core?.message}
            />

            <DiasFuerzaEditor
              dias={diasActual.map((dia, indice) => ({
                id: dias.fields[indice]?.key ?? String(indice),
                fuerza: dia.fuerza,
              }))}
              indiceActivo={diaActivo}
              onActivar={(indice) => setDiaActivo(indice)}
              onAgregarDia={agregarDia}
              onMoverDia={(desde, hasta) => {
                dias.move(desde, hasta);
                setDiaActivo(hasta);
              }}
              movilidad={movilidadActual}
              core={coreActual}
              onAgregarEjercicio={agregarEjercicioAlDia}
              onQuitarEjercicio={quitarEjercicioDelDia}
              onMoverEjercicio={moverEjercicioDelDia}
              errorGeneral={errors.dias?.message}
              erroresPorDia={diasActual.map(
                (_, indice) => errors.dias?.[indice]?.fuerza?.message,
              )}
            />
          </div>

          <PrescripcionesEditor fields={prescripciones.fields} />
        </div>

        <output className="sr-only">{isPending && 'Guardando plan…'}</output>
      </form>
    </FormProvider>
  );
}
