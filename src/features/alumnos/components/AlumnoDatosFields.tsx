import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import type {
  FieldErrors,
  UseFormGetValues,
  UseFormRegister,
  UseFormSetValue,
} from 'react-hook-form';
import { FechaInput } from '../../../components/forms/FechaInput';
import type { FechaIngresoCompleta } from '../../../components/forms/useFechaIngresoCompleta';
import { Input } from '../../../components/ui/Input';
import { Textarea } from '../../../components/ui/forms/Textarea';
import {
  getLocalDateValue,
  getLocalDateTimeValue,
} from '../../../lib/fechas-locales';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import type { AlumnoFormFields } from '../schemas/alumno-form.schema';
import type { AlumnoNomina } from '../types';

type CampoDatos = Exclude<
  keyof AlumnoFormFields,
  'profesorId' | 'observaciones'
>;

const fields: ReadonlyArray<{
  name: CampoDatos;
  label: string;
  type: ComponentProps<typeof Input>['type'] | 'calendar';
  inputMode?: ComponentProps<typeof Input>['inputMode'];
  optional?: boolean;
}> = [
  { name: 'nombre', label: 'Nombre', type: 'text' },
  {
    name: 'numeroDocumento',
    label: 'Número de documento',
    type: 'text',
    inputMode: 'numeric',
  },
  { name: 'numeroTelefono', label: 'Número de teléfono', type: 'tel' },
  { name: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'calendar' },
  { name: 'email', label: 'Email', type: 'email' },
  {
    name: 'fechaIngreso',
    label: 'Fecha de ingreso',
    type: 'datetime-local',
    optional: true,
  },
];

interface AlumnoDatosFieldsProps {
  register: UseFormRegister<AlumnoFormFields>;
  getValues: UseFormGetValues<AlumnoFormFields>;
  setValue: UseFormSetValue<AlumnoFormFields>;
  errors: FieldErrors<AlumnoFormFields>;
  disabled: boolean;
  alumno?: AlumnoNomina;
  fechaIngresoCompleta?: FechaIngresoCompleta;
  children?: ReactNode;
}

export function AlumnoDatosFields({
  register,
  getValues,
  setValue,
  errors,
  disabled,
  alumno,
  fechaIngresoCompleta,
  children,
}: AlumnoDatosFieldsProps) {
  const formId = useId();
  const profesorAsignadoId = formId + '-profesor-asignado';
  const fechaMaxima = getLocalDateValue();
  const fechaHoraMaxima = getLocalDateTimeValue();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, type, inputMode, optional }) => {
          const id = formId + '-' + name;
          const error = errors[name]?.message;
          const max =
            name === 'fechaNacimiento'
              ? fechaMaxima
              : name === 'fechaIngreso'
                ? fechaHoraMaxima
                : undefined;
          const ayuda =
            name === 'fechaIngreso'
              ? alumno
                ? 'Precargada con la fecha registrada. Si no la modificás o la dejás vacía, se conserva.'
                : 'Opcional. Si la dejás vacía, se usa el momento del alta.'
              : '';
          const describedBy = [
            ayuda ? id + '-ayuda' : '',
            error ? id + '-error' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const registration = register(
            name,
            name === 'fechaIngreso' && fechaIngresoCompleta
              ? {
                  onChange: fechaIngresoCompleta.onChange,
                  onBlur: fechaIngresoCompleta.onBlur,
                }
              : undefined,
          );
          const inputRef =
            name === 'fechaIngreso' && fechaIngresoCompleta
              ? (node: HTMLInputElement | null) => {
                  registration.ref(node);
                  fechaIngresoCompleta.setRef(node);
                }
              : registration.ref;

          return (
            <Field key={name} data-invalid={Boolean(error)}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              {type === 'calendar' ? (
                <FechaInput
                  id={id}
                  getValue={() => getValues(name) ?? ''}
                  onPick={(fecha) =>
                    setValue(name, fecha, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  max={max}
                  {...registration}
                  disabled={disabled}
                  required={!optional}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy || undefined}
                />
              ) : (
                <Input
                  id={id}
                  type={type}
                  inputMode={inputMode}
                  max={max}
                  {...registration}
                  ref={inputRef}
                  disabled={disabled}
                  required={!optional}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy || undefined}
                />
              )}
              {ayuda && (
                <FieldDescription id={id + '-ayuda'}>{ayuda}</FieldDescription>
              )}
              <FieldError id={id + '-error'}>{error}</FieldError>
            </Field>
          );
        })}
      </div>

      {alumno && (
        <Field>
          <FieldLabel htmlFor={profesorAsignadoId}>
            Profesor asignado
          </FieldLabel>
          <Input
            id={profesorAsignadoId}
            value={alumno.profesorAsignado?.nombre ?? 'Sin profesor'}
            readOnly
          />
          <FieldDescription>
            El profesor se cambia desde la acción de asignación.
          </FieldDescription>
        </Field>
      )}

      {children}

      <Field data-invalid={Boolean(errors.observaciones)}>
        <FieldLabel htmlFor={formId + '-observaciones'}>
          Observaciones
        </FieldLabel>
        <Textarea
          id={formId + '-observaciones'}
          rows={3}
          {...register('observaciones')}
          disabled={disabled}
          aria-invalid={Boolean(errors.observaciones)}
          aria-describedby={
            [
              formId + '-observaciones-ayuda',
              errors.observaciones ? formId + '-observaciones-error' : '',
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        <FieldDescription id={formId + '-observaciones-ayuda'}>
          {alumno
            ? 'Opcional. Si la vaciás, se eliminan las observaciones.'
            : 'Opcional.'}
        </FieldDescription>
        <FieldError id={formId + '-observaciones-error'}>
          {errors.observaciones?.message}
        </FieldError>
      </Field>
    </>
  );
}
