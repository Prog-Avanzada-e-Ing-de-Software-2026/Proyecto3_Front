import { Check } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { FieldError } from '../../../components/ui/forms/Field';
import { Textarea } from '../../../components/ui/forms/Textarea';
import { cn } from '../../../lib/cn';
import type { PlanDetalle } from '../../planes';
import { registroEntrenamientoSchema } from '../schemas/registro-entrenamiento.schema';
import type {
  EjercicioParaRegistrar,
  RegistroEntrenamiento,
  RegistroEntrenamientoInput,
} from '../schemas/registro-entrenamiento.schema';
import type { CrearEntrenamientoRequest } from '../types';
import { AvisoSalidaEntrenamiento } from './AvisoSalidaEntrenamiento';
import { ConfirmarRegistroEntrenamiento } from './ConfirmarRegistroEntrenamiento';
import { EjerciciosRealizadosEditor } from './EjerciciosRealizadosEditor';
import { GuiaEntrenamiento } from './GuiaEntrenamiento';
import { setRegistroEntrenamientoErrors } from './setRegistroEntrenamientoErrors';

interface RegistroEntrenamientoFormProps {
  plan: PlanDetalle;
  canFinalize: boolean;
  onFinalize: (request: CrearEntrenamientoRequest) => Promise<unknown>;
}

const defaults: RegistroEntrenamientoInput = { ejercicios: [], comentario: '' };

function focusFirstError(form: HTMLFormElement | null) {
  const target = form?.querySelector<HTMLElement>(
    '[aria-invalid="true"]:not([disabled]), [role="alert"][tabindex="-1"]',
  );
  target?.focus();
}

export function RegistroEntrenamientoForm({
  plan,
  canFinalize,
  onFinalize,
}: RegistroEntrenamientoFormProps) {
  // Vincula la etiqueta de comentario con su campo.
  const commentId = useId();
  const submitButton = useRef<HTMLButtonElement>(null);
  const formElement = useRef<HTMLFormElement>(null);
  const focusValidationError = useRef(false);
  const [confirmation, setConfirmation] =
    useState<RegistroEntrenamiento | null>(null);
  const [isGuiaExpanded, setIsGuiaExpanded] = useState(true);
  // Los tipos de useForm representan los valores de los campos, el contexto
  // del validador (acá no se usa) y los valores que Zod ya convirtió para finalize.
  const form = useForm<
    RegistroEntrenamientoInput,
    unknown,
    RegistroEntrenamiento
  >({
    resolver: zodResolver(registroEntrenamientoSchema),
    defaultValues: defaults,
    shouldFocusError: false,
  });
  const {
    // control vincula las listas con el formulario y register conecta cada input.
    control,
    register,
    // getValues lee lo cargado y handleSubmit ejecuta la validación de Zod.
    getValues,
    handleSubmit,
    // reset limpia al guardar, setError muestra rechazos y formState informa el estado.
    reset,
    setError,
    formState,
  } = form;
  const { errors, isDirty, isSubmitting } = formState;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'ejercicios',
  });
  const excluidos = new Set(fields.map(({ ejercicioId }) => ejercicioId));

  useEffect(() => {
    // Esperamos a que las tarjetas con errores se abran y sus controles estén habilitados.
    if (isSubmitting || !focusValidationError.current) return;
    focusValidationError.current = false;
    focusFirstError(formElement.current);
  }, [isSubmitting]);

  function addEjercicio(ejercicio: EjercicioParaRegistrar) {
    const current = getValues('ejercicios');
    if (
      current.some(({ ejercicioId }) => ejercicioId === ejercicio.ejercicioId)
    )
      return;
    // current.length es el índice del ejercicio nuevo. Si es el segundo, el foco
    // va a ejercicios.1.series.0.cantidad, la cantidad de su primera serie.
    append(
      { ...ejercicio, series: [{ cantidad: '', peso: '' }] },
      {
        focusName: `ejercicios.${current.length}.series.0.cantidad`,
      },
    );
  }

  async function saveEntrenamiento({
    ejercicios,
    comentario,
  }: RegistroEntrenamiento) {
    if (!canFinalize) return false;
    try {
      // Cada map arma un objeto nuevo. Del ejercicio toma el ID y las series.
      // La serie lleva cantidad y, si se cargó un peso, también peso.
      // onFinalize entrega este objeto a mutateAsync desde la página de registro.
      await onFinalize({
        ejercicios: ejercicios.map(({ ejercicioId, series }) => ({
          ejercicioId,
          series: series.map(({ cantidad, peso }) =>
            peso === undefined ? { cantidad } : { cantidad, peso },
          ),
        })),
        ...(comentario ? { comentario } : {}),
      });
      reset(defaults);
      return true;
    } catch (error) {
      setRegistroEntrenamientoErrors(error, ejercicios, setError);
      return false;
    }
  }

  return (
    <FormProvider {...form}>
      <AvisoSalidaEntrenamiento
        hayBorrador={isDirty}
        confirmando={confirmation !== null}
      />
      {confirmation && (
        <ConfirmarRegistroEntrenamiento
          onConfirm={() => saveEntrenamiento(confirmation)}
          onClose={() => setConfirmation(null)}
          onReturnFocus={(failed) => {
            if (failed) focusFirstError(formElement.current);
            else submitButton.current?.focus();
          }}
        />
      )}
      {/* noValidate desactiva la validación nativa del navegador.
          handleSubmit valida con Zod antes de abrir la confirmación. */}
      <form
        ref={formElement}
        noValidate
        onSubmit={(event) =>
          void handleSubmit(
            (values) => {
              if (canFinalize) setConfirmation(values);
            },
            () => {
              focusValidationError.current = true;
            },
          )(event)
        }
        className="grid gap-4"
      >
        <fieldset
          disabled={isSubmitting || confirmation !== null}
          className={cn(
            'grid min-w-0 gap-4 xl:items-start',
            isGuiaExpanded
              ? 'xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]'
              : 'xl:grid-cols-[4.5rem_minmax(0,1fr)]',
          )}
        >
          <GuiaEntrenamiento
            plan={plan}
            excluidos={excluidos}
            isExpanded={isGuiaExpanded}
            onToggle={() => setIsGuiaExpanded((expanded) => !expanded)}
            onAgregar={addEjercicio}
          />
          <div className="grid min-w-0 gap-3">
            <EjerciciosRealizadosEditor
              ejercicios={fields}
              onAdd={addEjercicio}
              onRemove={remove}
            />
            <div className="grid gap-1">
              <label htmlFor={commentId} className="text-sm font-medium">
                Comentario (opcional)
              </label>
              <Textarea
                id={commentId}
                rows={3}
                aria-invalid={Boolean(errors.comentario)}
                aria-describedby={
                  errors.comentario ? `${commentId}-error` : undefined
                }
                {...register('comentario')}
              />
              <FieldError id={`${commentId}-error`}>
                {errors.comentario?.message}
              </FieldError>
            </div>
            <FieldError tabIndex={-1}>
              {errors.root?.server?.message}
            </FieldError>
            <Button
              type="submit"
              ref={submitButton}
              disabled={!canFinalize || isSubmitting}
              className="sm:justify-self-end"
            >
              <Check aria-hidden="true" />
              Finalizar entrenamiento
            </Button>
          </div>
        </fieldset>
      </form>
    </FormProvider>
  );
}
