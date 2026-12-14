import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
import { useId, useRef } from 'react';
import type { ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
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
import { useCreateProfesor } from '../hooks/useCreateProfesor';
import { useUpdateProfesor } from '../hooks/useUpdateProfesor';
import { setProfesorFormErrors } from './profesor-errors';
import { profesorFormSchema } from '../schemas/profesor-form.schema';
import type {
  ProfesorFormFields,
  ProfesorFormValues,
} from '../schemas/profesor-form.schema';
import type { Profesor } from '../types';

interface ProfesorFormProps {
  profesor?: Profesor;
  onClose: () => void;
  onSaved: (mensaje: string) => void;
}

const fields: ReadonlyArray<{
  name: keyof ProfesorFormFields;
  label: string;
  type: ComponentProps<typeof Input>['type'];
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
  { name: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'fechaIngreso', label: 'Fecha de ingreso', type: 'datetime-local' },
];

export function ProfesorForm({
  profesor,
  onClose,
  onSaved,
}: ProfesorFormProps) {
  const formId = useId();
  const fechaMaxima = getLocalDateValue();
  const fechaHoraMaxima = getLocalDateTimeValue();
  const submitting = useRef(false);
  const create = useCreateProfesor();
  const update = useUpdateProfesor();
  const isPending = create.isPending || update.isPending;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfesorFormFields, unknown, ProfesorFormValues>({
    resolver: zodResolver(profesorFormSchema),
    defaultValues: {
      nombre: profesor?.nombre ?? '',
      numeroDocumento: profesor?.numeroDocumento ?? '',
      numeroTelefono: profesor?.numeroTelefono ?? '',
      fechaNacimiento: profesor?.fechaNacimiento ?? '',
      email: profesor?.email ?? '',
      fechaIngreso: '',
    },
  });

  function handleClose() {
    if (!submitting.current) onClose();
  }

  async function submit({ fechaIngreso, ...required }: ProfesorFormValues) {
    if (submitting.current) return;
    submitting.current = true;
    try {
      const input = fechaIngreso ? { ...required, fechaIngreso } : required;
      const result = await (profesor
        ? update.mutateAsync({ id: profesor.id, input })
        : create.mutateAsync(input));
      onSaved(result.mensaje);
    } catch (error) {
      setProfesorFormErrors(error, setError);
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Dialog
      title={profesor ? 'Modificar profesor' : 'Nuevo profesor'}
      onClose={handleClose}
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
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
            return (
              <Field key={name} data-invalid={Boolean(error)}>
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                <Input
                  id={id}
                  type={type}
                  inputMode={inputMode}
                  max={max}
                  {...register(name)}
                  readOnly={isPending}
                  required={!optional}
                  aria-invalid={Boolean(error)}
                  aria-describedby={description || undefined}
                />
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
        {errors.root?.message && (
          <Alert variant="destructive" role="alert">
            {errors.root.message}
          </Alert>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {profesor ? (
              <Save aria-hidden="true" />
            ) : (
              <Plus aria-hidden="true" />
            )}
            {isPending
              ? 'Guardando…'
              : profesor
                ? 'Guardar cambios'
                : 'Dar de alta'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
