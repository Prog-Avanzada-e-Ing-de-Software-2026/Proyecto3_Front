import { UserCheck, UserMinus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmationDialog } from '../../../components/ui/dialogs/ConfirmationDialog';
import { IconButton } from '../../../components/ui/IconButton';
import { isAlumnoStateError } from '../api/alumnos.service';
import { useDeactivateAlumno } from '../hooks/useDeactivateAlumno';
import { useReactivateAlumno } from '../hooks/useReactivateAlumno';
import type { AlumnoNomina } from '../types';
import { getAlumnoErrorMessage } from './alumno-errors';

interface AlumnoEstadoActionProps {
  alumno: AlumnoNomina;
  onSuccess: (mensaje: string) => void;
  onStateError: (mensaje: string) => void;
}

export function AlumnoEstadoAction({
  alumno,
  onSuccess,
  onStateError,
}: AlumnoEstadoActionProps) {
  const activo = alumno.activo;
  const label = activo ? 'Dar de baja' : 'Reactivar';
  const [errorMessage, setErrorMessage] = useState('');
  const deactivate = useDeactivateAlumno();
  const reactivate = useReactivateAlumno();

  async function confirm() {
    try {
      if (activo) {
        await deactivate.mutateAsync(alumno.id);
        onSuccess('El alumno fue dado de baja correctamente.');
      } else {
        const result = await reactivate.mutateAsync(alumno.id);
        onSuccess(result.mensaje);
      }
    } catch (error) {
      const message = getAlumnoErrorMessage(
        error,
        'No se pudo completar la acción.',
      );
      setErrorMessage(message);
      if (isAlumnoStateError(error)) onStateError(message);
      throw error;
    }
  }

  return (
    <ConfirmationDialog
      trigger={
        <IconButton
          icon={activo ? UserMinus : UserCheck}
          label={label + ' a ' + alumno.nombre}
          tooltip={label}
          className={
            activo
              ? 'text-red-400 hover:bg-red-400/10 hover:text-red-300'
              : 'text-lime-accent hover:bg-lime-accent/10 hover:text-lime-accent'
          }
        />
      }
      destructive={activo}
      title={label + ' a ' + alumno.nombre}
      description={
        activo
          ? 'El alumno dejará de acceder a la aplicación. Sus planes y entrenamientos se conservarán.'
          : 'Se habilitará la cuenta existente. El profesor asignado se conservará únicamente si el servidor lo encuentra activo.'
      }
      confirmLabel={label}
      pendingLabel={activo ? 'Dando de baja…' : 'Reactivando…'}
      onConfirm={confirm}
      errorMessage={errorMessage}
      getErrorMessage={(error) =>
        getAlumnoErrorMessage(error, 'No se pudo completar la acción.')
      }
    />
  );
}
