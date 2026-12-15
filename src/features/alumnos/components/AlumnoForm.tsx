import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  FECHA_INGRESO_INCOMPLETA,
  useFechaIngresoCompleta,
} from '../../../components/forms/useFechaIngresoCompleta';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import { ProfesorSelector, type ProfesorSeleccionado } from '../../profesores';
import { formatDateDisplay } from '../../../lib/fechas-locales';
import { useCreateAlumno } from '../hooks/useCreateAlumno';
import { useUpdateAlumno } from '../hooks/useUpdateAlumno';
import {
  alumnoCreateSchema,
  alumnoEditSchema,
} from '../schemas/alumno-form.schema';
import type {
  AlumnoFormFields,
  AlumnoFormValues,
} from '../schemas/alumno-form.schema';
import type { AlumnoDatosInput, AlumnoNomina } from '../types';
import { AlumnoDatosFields } from './AlumnoDatosFields';
import { setAlumnoFormErrors } from './alumno-errors';

interface AlumnoFormProps {
  alumno?: AlumnoNomina;
  onClose: () => void;
  onSaved: (mensaje: string) => void;
}

function toLocalDateTimeValue(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    date.getFullYear() +
    '-' +
    pad(date.getMonth() + 1) +
    '-' +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    ':' +
    pad(date.getMinutes())
  );
}

export function AlumnoForm({ alumno, onClose, onSaved }: AlumnoFormProps) {
  const submitting = useRef(false);
  const create = useCreateAlumno();
  const update = useUpdateAlumno();
  const isPending = create.isPending || update.isPending;
  const [profesorSeleccionado, setProfesorSeleccionado] =
    useState<ProfesorSeleccionado | null>(null);
  const fechaIngresoInicial = alumno
    ? toLocalDateTimeValue(alumno.fechaIngreso)
    : '';

  const {
    control,
    register,
    getValues,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<AlumnoFormFields, unknown, AlumnoFormValues>({
    resolver: zodResolver(alumno ? alumnoEditSchema : alumnoCreateSchema),
    defaultValues: {
      nombre: alumno?.nombre ?? '',
      numeroDocumento: alumno?.numeroDocumento ?? '',
      numeroTelefono: alumno?.numeroTelefono ?? '',
      fechaNacimiento: alumno ? formatDateDisplay(alumno.fechaNacimiento) : '',
      email: alumno?.email ?? '',
      fechaIngreso: fechaIngresoInicial,
      observaciones: alumno?.observaciones ?? '',
      profesorId: undefined,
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

  function construirDatos(values: AlumnoFormValues): AlumnoDatosInput {
    const fechaIngreso =
      values.fechaIngreso && values.fechaIngreso !== fechaIngresoInicial
        ? new Date(values.fechaIngreso).toISOString()
        : undefined;

    return {
      nombre: values.nombre,
      numeroDocumento: values.numeroDocumento,
      numeroTelefono: values.numeroTelefono,
      fechaNacimiento: values.fechaNacimiento,
      email: values.email,
      ...(fechaIngreso ? { fechaIngreso } : {}),
      observaciones: values.observaciones,
    };
  }

  async function submit(values: AlumnoFormValues) {
    if (submitting.current) return;
    clearErrors('root');
    if (!fechaIngresoCompleta.validate()) return;
    submitting.current = true;
    try {
      const datos = construirDatos(values);
      if (alumno) {
        const result = await update.mutateAsync({
          id: alumno.id,
          input: datos,
        });
        onSaved(result.mensaje);
        return;
      }

      if (values.profesorId === undefined) {
        setError('profesorId', {
          message: 'Seleccioná un profesor activo.',
        });
        return;
      }

      const result = await create.mutateAsync({
        ...datos,
        profesorId: values.profesorId,
      });
      onSaved(result.mensaje);
    } catch (error) {
      setAlumnoFormErrors(error, setError);
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Dialog
      title={alumno ? 'Modificar alumno' : 'Nuevo alumno'}
      onClose={handleClose}
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <AlumnoDatosFields
          register={register}
          getValues={getValues}
          setValue={setValue}
          errors={errors}
          disabled={isPending}
          alumno={alumno}
          fechaIngresoCompleta={fechaIngresoCompleta}
        >
          {!alumno && (
            <Controller
              control={control}
              name="profesorId"
              render={({ field }) => (
                <ProfesorSelector
                  value={profesorSeleccionado}
                  onChange={(profesor) => {
                    setProfesorSeleccionado(profesor);
                    field.onChange(profesor?.id);
                    clearErrors('root');
                  }}
                  error={errors.profesorId?.message}
                  disabled={isPending}
                />
              )}
            />
          )}
        </AlumnoDatosFields>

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
            {alumno ? <Save aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {isPending
              ? 'Guardando…'
              : alumno
                ? 'Guardar cambios'
                : 'Dar de alta'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
