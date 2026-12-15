import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { FechaInput } from '../../../components/forms/FechaInput';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import {
  formatDateDisplay,
  getLocalDateValue,
  parseDateDisplay,
} from '../../../lib/fechas-locales';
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
import { useObjetivosPlan } from '../../objetivos-plan';
import { calcularFechaHasta } from './plan-format';
import type { PlanFormValues } from '../schemas/plan.schema';
import type { AlumnoSeleccionable } from '../types';

interface PlanBaseFieldsProps {
  alumno: AlumnoSeleccionable;
  alumnos: readonly AlumnoSeleccionable[];
  diasCount: number;
  onDiasChange: (cantidad: number) => void;
  modoEdicion?: boolean;
}

const triggerClassName = 'h-9 min-h-9 py-1';

export function PlanBaseFields({
  alumno,
  alumnos,
  diasCount,
  onDiasChange,
  modoEdicion = false,
}: PlanBaseFieldsProps) {
  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<PlanFormValues>();
  const objetivos = useObjetivosPlan({ page: 1, limit: 100 });
  const fechaDesde = useWatch({ control, name: 'fechaDesde' });
  const cantidadSemanas = useWatch({ control, name: 'cantidadSemanas' });
  const fechaHasta =
    calcularFechaHasta(parseDateDisplay(fechaDesde ?? ''), cantidadSemanas) ??
    '';
  const fechaHastaDisplay = fechaHasta ? formatDateDisplay(fechaHasta) : '';
  const opciones = [alumno, ...alumnos.filter((item) => item.id !== alumno.id)];

  return (
    <Card className="px-4 py-3">
      <h2 className="sr-only">Configuración</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Field className="gap-1.5" data-invalid={Boolean(errors.alumnoId)}>
          <FieldLabel htmlFor="plan-alumno">Alumno</FieldLabel>
          <Controller
            control={control}
            name="alumnoId"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value ? String(field.value) : undefined}
                onValueChange={(valor) => field.onChange(Number(valor))}
                disabled={modoEdicion}
              >
                <SelectTrigger
                  id="plan-alumno"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={Boolean(errors.alumnoId)}
                  aria-describedby={
                    errors.alumnoId ? 'plan-alumno-error' : undefined
                  }
                  className={triggerClassName}
                >
                  <SelectValue placeholder="Elegí un alumno" />
                </SelectTrigger>
                <SelectContent>
                  {opciones.map((opcion) => (
                    <SelectItem key={opcion.id} value={String(opcion.id)}>
                      {opcion.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError id="plan-alumno-error">
            {errors.alumnoId?.message}
          </FieldError>
        </Field>

        <Field className="gap-1.5" data-invalid={Boolean(errors.objetivoId)}>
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
                  className={triggerClassName}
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

        <Field className="gap-1.5" data-invalid={Boolean(errors.fechaDesde)}>
          <FieldLabel htmlFor="plan-fecha-desde">Fecha desde</FieldLabel>
          <FechaInput
            id="plan-fecha-desde"
            getValue={() => getValues('fechaDesde') ?? ''}
            onPick={(fecha) =>
              setValue('fechaDesde', fecha, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            min={getLocalDateValue()}
            className={triggerClassName}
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

        <Field
          className="gap-1.5"
          data-invalid={Boolean(errors.cantidadSemanas)}
        >
          <FieldLabel htmlFor="plan-semanas">Duración</FieldLabel>
          <Controller
            control={control}
            name="cantidadSemanas"
            render={({ field }) => (
              <Select
                name={field.name}
                value={String(field.value)}
                onValueChange={(valor) => field.onChange(Number(valor))}
              >
                <SelectTrigger
                  id="plan-semanas"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={Boolean(errors.cantidadSemanas)}
                  className={triggerClassName}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 9 }, (_, indice) => indice + 4).map(
                    (semanas) => (
                      <SelectItem key={semanas} value={String(semanas)}>
                        {semanas} semanas
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError id="plan-semanas-error">
            {errors.cantidadSemanas?.message}
          </FieldError>
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="plan-fecha-hasta">Fecha hasta</FieldLabel>
          <Input
            id="plan-fecha-hasta"
            type="text"
            className={triggerClassName}
            value={fechaHastaDisplay}
            readOnly
          />
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="plan-dias">Días</FieldLabel>
          <Select
            value={String(diasCount)}
            onValueChange={(valor) => onDiasChange(Number(valor))}
          >
            <SelectTrigger id="plan-dias" className={triggerClassName}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((dias) => (
                <SelectItem key={dias} value={String(dias)}>
                  {dias} {dias === 1 ? 'día' : 'días'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
    </Card>
  );
}
