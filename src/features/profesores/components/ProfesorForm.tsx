import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  FECHA_INGRESO_INCOMPLETA,
  useFechaIngresoCompleta,
} from '../../../components/forms/useFechaIngresoCompleta';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import { formatDateDisplay } from '../../../lib/fechas-locales';
import { useCreateProfesor } from '../hooks/useCreateProfesor';
import { useUpdateProfesor } from '../hooks/useUpdateProfesor';
import { setProfesorFormErrors } from './profesor-errors';
import { ProfesorDatosFields } from './ProfesorDatosFields';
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

export function ProfesorForm({
  profesor,
  onClose,
  onSaved,
}: ProfesorFormProps) {
  const submitting = useRef(false);
  const create = useCreateProfesor();
  const update = useUpdateProfesor();
  const isPending = create.isPending || update.isPending;
  const {
    register,
    getValues,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProfesorFormFields, unknown, ProfesorFormValues>({
    resolver: zodResolver(profesorFormSchema),
    defaultValues: {
      nombre: profesor?.nombre ?? '',
      numeroDocumento: profesor?.numeroDocumento ?? '',
      numeroTelefono: profesor?.numeroTelefono ?? '',
      fechaNacimiento: profesor
        ? formatDateDisplay(profesor.fechaNacimiento)
        : '',
      email: profesor?.email ?? '',
      fechaIngreso: '',
    },
  });
  const fechaIngresoCompleta = useFechaIngresoCompleta({
    onIncompleta: () =>
      setError('fechaIngreso', {
        type: 'manual',
        message: FECHA_INGRESO_INCOMPLETA,
      }),
    onValida: () => clearErrors('fechaIngreso'),
  });

  function handleClose() {
    if (!submitting.current) onClose();
  }

  async function submit({ fechaIngreso, ...required }: ProfesorFormValues) {
    if (submitting.current) return;
    if (!fechaIngresoCompleta.validate()) return;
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
        <ProfesorDatosFields
          register={register}
          getValues={getValues}
          setValue={setValue}
          errors={errors}
          disabled={isPending}
          profesor={profesor}
          fechaIngresoCompleta={fechaIngresoCompleta}
        />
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
