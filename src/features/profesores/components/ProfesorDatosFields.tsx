import { useId } from 'react';
import type { ComponentProps } from 'react';
import type {
  FieldErrors,
  UseFormGetValues,
  UseFormRegister,
  UseFormSetValue,
} from 'react-hook-form';
import { FechaInput } from '../../../components/forms/FechaInput';
import type { FechaIngresoCompleta } from '../../../components/forms/useFechaIngresoCompleta';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import {
  getLocalDateValue,
  getLocalDateTimeValue,
} from '../../../lib/fechas-locales';
import type { ProfesorFormFields } from '../schemas/profesor-form.schema';
import type { Profesor } from '../types';

const fields: ReadonlyArray<{
  name: keyof ProfesorFormFields;
  label: string;
  type: ComponentProps<typeof Input>['type'] | 'calendar';
  inputMode?: ComponentProps<typeof Input>['inputMode'];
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
  { name: 'fechaIngreso', label: 'Fecha de ingreso', type: 'datetime-local' },
];

interface ProfesorDatosFieldsProps {
  register: UseFormRegister<ProfesorFormFields>;
  getValues: UseFormGetValues<ProfesorFormFields>;
  setValue: UseFormSetValue<ProfesorFormFields>;
  errors: FieldErrors<ProfesorFormFields>;
  disabled: boolean;
  profesor?: Profesor;
  fechaIngresoCompleta: FechaIngresoCompleta;
}

export function ProfesorDatosFields({
  register,
  getValues,
  setValue,
  errors,
  disabled,
  profesor,
  fechaIngresoCompleta,
}: ProfesorDatosFieldsProps) {
  const formId = useId();
  const fechaMaxima = getLocalDateValue();
  const fechaHoraMaxima = getLocalDateTimeValue();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(({ name, label, type, inputMode }) => {
        const id = formId + '-' + name;
        const error = errors[name]?.message;
        const optional = name === 'fechaIngreso';
        const max =
          name === 'fechaNacimiento'
            ? fechaMaxima
            : name === 'fechaIngreso'
              ? fechaHoraMaxima
              : undefined;
        const description = [
          optional ? id + '-ayuda' : '',
          error ? id + '-error' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const registration = register(
          name,
          name === 'fechaIngreso'
            ? {
                onChange: fechaIngresoCompleta.onChange,
                onBlur: fechaIngresoCompleta.onBlur,
              }
            : undefined,
        );
        const inputRef =
          name === 'fechaIngreso'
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
                readOnly={disabled}
                required={!optional}
                aria-invalid={Boolean(error)}
                aria-describedby={description || undefined}
              />
            ) : (
              <Input
                id={id}
                type={type}
                inputMode={inputMode}
                max={max}
                {...registration}
                ref={inputRef}
                readOnly={disabled}
                required={!optional}
                aria-invalid={Boolean(error)}
                aria-describedby={description || undefined}
              />
            )}
            {optional && (
              <FieldDescription id={id + '-ayuda'}>
                {profesor
                  ? 'Dejala vacía para conservar la fecha registrada.'
                  : 'Dejala vacía para usar el momento del alta.'}
                {' Si la completás, se usa la hora local.'}
              </FieldDescription>
            )}
            <FieldError id={id + '-error'}>{error}</FieldError>
          </Field>
        );
      })}
    </div>
  );
}
