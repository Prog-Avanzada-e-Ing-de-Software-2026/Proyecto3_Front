import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { Link } from 'react-router';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { usePlanBlocks } from '../hooks/usePlanBlocks';
import { usePlanSubmit } from '../hooks/usePlanSubmit';
import {
  planFormSchema,
  prescripcionPorDefecto,
  type PlanFormValues,
} from '../schemas/plan.schema';
import type { AlumnoAsignado } from '../types';
import { BloquesCompartidos } from './BloquesCompartidos';
import { DiasFuerzaEditor } from './DiasFuerzaEditor';
import { PlanBaseFields } from './PlanBaseFields';
import { PrescripcionesEditor } from './PrescripcionesEditor';

interface PlanBuilderFormProps {
  alumno: AlumnoAsignado;
}

export function PlanBuilderForm({ alumno }: PlanBuilderFormProps) {
  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      fechaDesde: '',
      cantidadSemanas: 4,
      objetivoId: 0,
      comentario: '',
      movilidad: [],
      core: [],
      dias: [{ fuerza: [] }],
      prescripcionesSemanales: Array.from({ length: 4 }, () => ({
        ...prescripcionPorDefecto,
      })),
    },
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

  const semanas = useWatch({ control, name: 'cantidadSemanas' });
  const movilidadActual = useWatch({ control, name: 'movilidad' }) ?? [];
  const coreActual = useWatch({ control, name: 'core' }) ?? [];
  const diasActual = useWatch({ control, name: 'dias' }) ?? [];
  const [diaActivo, setDiaActivo] = useState(0);

  useEffect(() => {
    if (!Number.isInteger(semanas) || semanas < 4 || semanas > 12) return;
    const actuales = getValues('prescripcionesSemanales');
    if (actuales.length === semanas) return;
    const nuevas = Array.from({ length: semanas }, (_, indice) =>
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
  } = usePlanBlocks({
    movilidadActual,
    coreActual,
    diasActual,
    movilidad,
    core,
    setValue,
  });
  const { submit, isPending, registrado } = usePlanSubmit(alumno, setError);

  return (
    <FormProvider {...form}>
      <form
        className="grid gap-6"
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon">
              <Link to="/mis-alumnos" aria-label="Volver a mis alumnos">
                <ArrowLeft aria-hidden="true" />
              </Link>
            </Button>
            <h1 className="text-2xl font-bold">Nuevo plan</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button asChild variant="outline">
              <Link to="/mis-alumnos">Cancelar</Link>
            </Button>
          </div>
        </div>

        {errors.root?.message && (
          <Alert variant="destructive">
            <AlertTitle>No se pudo registrar el plan</AlertTitle>
            <AlertDescription>{errors.root.message}</AlertDescription>
          </Alert>
        )}

        {registrado && (
          <Alert>
            <AlertTitle>Plan registrado</AlertTitle>
            <AlertDescription className="grid gap-2">
              <span>
                Se registró el plan N.º {registrado.numeroPlan} para{' '}
                {alumno.nombre}.
              </span>
              <Link className="text-lime-accent underline" to="/mis-alumnos">
                Volver a mis alumnos
              </Link>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
          <PlanBaseFields
            alumno={alumno}
            diasCount={diasActual.length}
            onDiasChange={cambiarCantidadDias}
          />

          <div className="grid content-start gap-4">
            <BloquesCompartidos
              movilidad={movilidadActual}
              core={coreActual}
              onAgregarMovilidad={agregarMovilidad}
              onQuitarMovilidad={(indice) => movilidad.remove(indice)}
              onAgregarCore={agregarCore}
              onQuitarCore={(indice) => core.remove(indice)}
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
              onActivar={setDiaActivo}
              onAgregarDia={agregarDia}
              movilidad={movilidadActual}
              core={coreActual}
              onAgregarEjercicio={agregarEjercicioAlDia}
              onQuitarEjercicio={quitarEjercicioDelDia}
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
