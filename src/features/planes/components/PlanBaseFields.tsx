import { Controller, useFormContext } from 'react-hook-form';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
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
import type { PlanFormValues } from '../schemas/plan.schema';
import type { AlumnoSeleccionable, PlanListado } from '../types';

import { ComentarioField } from './ComentarioField';
import { CopiaOrigenField } from './CopiaOrigenField';

interface PlanBaseFieldsProps {
  alumno: AlumnoSeleccionable;
  alumnos: readonly AlumnoSeleccionable[];
  planes: readonly PlanListado[];
  diasCount: number;
  onDiasChange: (cantidad: number) => void;
  copiaPlanId?: number;
  onCopiaChange: (id?: number) => void;
  copia?: { numeroPlan: number; objetivo: string };
  modoEdicion?: boolean;
}

export function PlanBaseFields({
  alumno,
  alumnos,
  planes,
  diasCount,
  onDiasChange,
  copiaPlanId,
  onCopiaChange,
  copia,
  modoEdicion = false,
}: PlanBaseFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<PlanFormValues>();
  const objetivos = useObjetivosPlan({ page: 1, limit: 100 });
  const opciones = [alumno, ...alumnos.filter((item) => item.id !== alumno.id)];

  return (
    <Card className="p-4">
      <h2 className="text-lg font-semibold">Configuración</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <Field data-invalid={Boolean(errors.alumnoId)}>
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

        <Field>
          <FieldLabel htmlFor="plan-dias">Días</FieldLabel>
          <Select
            value={String(diasCount)}
            onValueChange={(valor) => onDiasChange(Number(valor))}
          >
            <SelectTrigger id="plan-dias">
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

        <div className="md:col-span-2">
          <ComentarioField />
        </div>

        {!modoEdicion && (
          <div className="md:col-span-2">
            <CopiaOrigenField
              planes={planes}
              copiaPlanId={copiaPlanId}
              copia={copia}
              onChange={onCopiaChange}
            />
          </div>
        )}
      </div>
    </Card>
  );
}
