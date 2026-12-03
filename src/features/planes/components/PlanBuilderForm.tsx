import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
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
import { FieldError } from '../../../components/ui/forms/Field';
import { usePlanBlocks } from '../hooks/usePlanBlocks';
import { usePlanSubmit } from '../hooks/usePlanSubmit';
import {
  planFormSchema,
  prescripcionPorDefecto,
  type PlanFormValues,
} from '../schemas/plan.schema';
import type { AlumnoAsignado } from '../types';
import { BloqueEjercicios } from './BloqueEjercicios';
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

  useEffect(() => {
    if (!Number.isInteger(semanas) || semanas < 4 || semanas > 12) return;
    const actuales = getValues('prescripcionesSemanales');
    if (actuales.length === semanas) return;
    const nuevas = Array.from({ length: semanas }, (_, indice) =>
      actuales[indice] ? actuales[indice] : { ...prescripcionPorDefecto },
    );
    prescripciones.replace(nuevas);
  }, [semanas, getValues, prescripciones]);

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
        <PlanBaseFields />

        <div className="grid gap-6 lg:grid-cols-2">
          <BloqueEjercicios
            idPrefix="movilidad"
            titulo="Movilidad"
            descripcion="Se comparte en todos los días del plan."
            ejercicios={movilidadActual}
            excluidos={[...movilidadActual, ...coreActual].map(
              (ejercicio) => ejercicio.id,
            )}
            onAgregar={agregarMovilidad}
            onQuitar={(indice) => movilidad.remove(indice)}
            error={
              duplicado?.clave === 'movilidad' ? duplicado.mensaje : undefined
            }
          />
          <BloqueEjercicios
            idPrefix="core"
            titulo="Core"
            descripcion="Se comparte en todos los días del plan."
            ejercicios={coreActual}
            excluidos={[...movilidadActual, ...coreActual].map(
              (ejercicio) => ejercicio.id,
            )}
            onAgregar={agregarCore}
            onQuitar={(indice) => core.remove(indice)}
            error={duplicado?.clave === 'core' ? duplicado.mensaje : undefined}
          />
        </div>
        {errors.movilidad?.message && (
          <FieldError>{errors.movilidad.message}</FieldError>
        )}
        {errors.core?.message && <FieldError>{errors.core.message}</FieldError>}

        <DiasFuerzaEditor
          dias={diasActual.map((dia, indice) => ({
            id: dias.fields[indice]?.key ?? String(indice),
            fuerza: dia.fuerza,
          }))}
          movilidad={movilidadActual}
          core={coreActual}
          onAgregarDia={() => {
            if (diasActual.length < 5) dias.append({ fuerza: [] });
          }}
          onQuitarDia={(indice) => {
            if (diasActual.length > 1) dias.remove(indice);
          }}
          onAgregarEjercicio={agregarEjercicioAlDia}
          onQuitarEjercicio={quitarEjercicioDelDia}
          errorGeneral={errors.dias?.message}
          erroresPorDia={diasActual.map(
            (_, indice) => errors.dias?.[indice]?.fuerza?.message,
          )}
        />

        <PrescripcionesEditor fields={prescripciones.fields} />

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

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Registrando…' : 'Registrar plan'}
          </Button>
          <Button asChild variant="outline">
            <Link to="/mis-alumnos">Cancelar</Link>
          </Button>
        </div>
        <output className="sr-only">{isPending && 'Registrando plan…'}</output>
      </form>
    </FormProvider>
  );
}
