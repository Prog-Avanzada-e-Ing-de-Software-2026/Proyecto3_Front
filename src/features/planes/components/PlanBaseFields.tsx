import { Controller, useFormContext } from 'react-hook-form';
import { Alert, AlertDescription } from '../../../components/ui/Alert';
import { Input } from '../../../components/ui/Input';
import { Textarea } from '../../../components/ui/forms/Textarea';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/forms/Select';
import { useObjetivosPlan } from '../hooks/useObjetivosPlan';
import type { PlanFormValues } from '../schemas/plan.schema';

export function PlanBaseFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<PlanFormValues>();
  const objetivos = useObjetivosPlan({ page: 1, limit: 100 });

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      <Field data-invalid={Boolean(errors.fechaDesde)}>
        <FieldLabel htmlFor="plan-fecha-desde">Fecha de inicio</FieldLabel>
        <Input
          id="plan-fecha-desde"
          type="date"
          aria-invalid={Boolean(errors.fechaDesde)}
          aria-describedby={
            errors.fechaDesde ? 'plan-fecha-desde-error' : undefined
          }
          {...register('fechaDesde')}
        />
        <FieldError id="plan-fecha-desde-error">
          {errors.fechaDesde?.message}
        </FieldError>
      </Field>

      <Field data-invalid={Boolean(errors.cantidadSemanas)}>
        <FieldLabel htmlFor="plan-semanas">Cantidad de semanas</FieldLabel>
        <Input
          id="plan-semanas"
          type="number"
          min={4}
          max={12}
          step={1}
          inputMode="numeric"
          aria-invalid={Boolean(errors.cantidadSemanas)}
          aria-describedby={
            errors.cantidadSemanas ? 'plan-semanas-error' : 'plan-semanas-ayuda'
          }
          {...register('cantidadSemanas', { valueAsNumber: true })}
        />
        <FieldDescription id="plan-semanas-ayuda">
          Entre 4 y 12 semanas.
        </FieldDescription>
        <FieldError id="plan-semanas-error">
          {errors.cantidadSemanas?.message}
        </FieldError>
      </Field>

      <Field data-invalid={Boolean(errors.objetivoId)}>
        <FieldLabel htmlFor="plan-objetivo">Objetivo</FieldLabel>
        <Controller
          control={control}
          name="objetivoId"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ? String(field.value) : undefined}
              onValueChange={(valor) => field.onChange(Number(valor))}
              disabled={objetivos.isLoading || objetivos.isError}
            >
              <SelectTrigger
                id="plan-objetivo"
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={Boolean(errors.objetivoId)}
                aria-describedby={
                  errors.objetivoId ? 'plan-objetivo-error' : undefined
                }
              >
                <SelectValue
                  placeholder={
                    objetivos.isLoading
                      ? 'Cargando objetivos…'
                      : 'Elegí un objetivo'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {objetivos.data?.items.map((objetivo) => (
                  <SelectItem key={objetivo.id} value={String(objetivo.id)}>
                    {objetivo.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError id="plan-objetivo-error">
          {errors.objetivoId?.message}
        </FieldError>
        {objetivos.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              No se pudieron cargar los objetivos.
            </AlertDescription>
          </Alert>
        )}
      </Field>

      <Field
        data-invalid={Boolean(errors.comentario)}
        className="sm:col-span-2"
      >
        <FieldLabel htmlFor="plan-comentario">Comentario (opcional)</FieldLabel>
        <Textarea
          id="plan-comentario"
          rows={3}
          aria-invalid={Boolean(errors.comentario)}
          aria-describedby={
            errors.comentario ? 'plan-comentario-error' : undefined
          }
          {...register('comentario')}
        />
        <FieldError id="plan-comentario-error">
          {errors.comentario?.message}
        </FieldError>
      </Field>
    </section>
  );
}
