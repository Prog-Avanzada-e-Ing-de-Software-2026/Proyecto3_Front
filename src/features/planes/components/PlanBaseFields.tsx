import { Controller, useFormContext } from 'react-hook-form';
import { Card } from '../../../components/ui/Card';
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
import type { AlumnoAsignado } from '../types';

const CLASE_SELECT =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-accent disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

interface PlanBaseFieldsProps {
  alumno: AlumnoAsignado;
  diasCount: number;
  onDiasChange: (cantidad: number) => void;
  copia?: { numeroPlan: number; objetivo: string };
}

export function PlanBaseFields({
  alumno,
  diasCount,
  onDiasChange,
  copia,
}: PlanBaseFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<PlanFormValues>();
  const objetivos = useObjetivosPlan({ page: 1, limit: 100 });

  return (
    <Card className="p-4">
      <h2 className="text-lg font-semibold">Configuración</h2>
      <div className="mt-4 grid gap-4">
        <Field>
          <FieldLabel htmlFor="plan-alumno">Alumno</FieldLabel>
          <Select value={String(alumno.id)} disabled>
            <SelectTrigger id="plan-alumno">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={String(alumno.id)}>{alumno.nombre}</SelectItem>
            </SelectContent>
          </Select>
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
            <FieldDescription className="text-red-300">
              No se pudieron cargar los objetivos.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.fechaDesde)}>
          <FieldLabel htmlFor="plan-fecha-desde">Fecha desde</FieldLabel>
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
          <FieldLabel htmlFor="plan-semanas">Duración</FieldLabel>
          <select
            id="plan-semanas"
            className={CLASE_SELECT}
            aria-invalid={Boolean(errors.cantidadSemanas)}
            {...register('cantidadSemanas', { valueAsNumber: true })}
          >
            {Array.from({ length: 9 }, (_, indice) => indice + 4).map(
              (semanas) => (
                <option key={semanas} value={semanas}>
                  {semanas} semanas
                </option>
              ),
            )}
          </select>
          <FieldError id="plan-semanas-error">
            {errors.cantidadSemanas?.message}
          </FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="plan-dias">Días</FieldLabel>
          <select
            id="plan-dias"
            className={CLASE_SELECT}
            value={diasCount}
            onChange={(event) => onDiasChange(Number(event.target.value))}
          >
            {[1, 2, 3, 4, 5].map((dias) => (
              <option key={dias} value={dias}>
                {dias} {dias === 1 ? 'día' : 'días'}
              </option>
            ))}
          </select>
        </Field>

        <Field data-invalid={Boolean(errors.comentario)}>
          <FieldLabel htmlFor="plan-comentario">
            Comentario (opcional)
          </FieldLabel>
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

        <Field>
          <FieldLabel htmlFor="plan-copiar">Copiar de</FieldLabel>
          <select
            id="plan-copiar"
            className={CLASE_SELECT}
            disabled
            aria-describedby="plan-copiar-ayuda"
          >
            <option>
              {copia
                ? `Plan #${copia.numeroPlan} · ${copia.objetivo}`
                : '— desde cero —'}
            </option>
          </select>
          <FieldDescription id="plan-copiar-ayuda">
            {copia
              ? 'Se copian estructura y prescripciones; elegí una fecha de inicio nueva.'
              : 'Elegí un plan del listado para copiarlo.'}
          </FieldDescription>
        </Field>
      </div>
    </Card>
  );
}
