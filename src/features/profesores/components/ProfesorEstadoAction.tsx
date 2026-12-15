import { UserCheck, UserMinus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmationDialog } from '../../../components/ui/dialogs/ConfirmationDialog';
import { IconButton } from '../../../components/ui/IconButton';
import { isProfesorStateError } from '../api/profesores.service';
import { useDeactivateProfesor } from '../hooks/useDeactivateProfesor';
import { useReactivateProfesor } from '../hooks/useReactivateProfesor';
import { getProfesorErrorMessage } from './profesor-errors';
import type { Profesor } from '../types';

interface ProfesorEstadoActionProps {
  profesor: Profesor;
  onSuccess: (mensaje: string) => void;
  onStateError: (mensaje: string) => void;
}

export function ProfesorEstadoAction({
  profesor,
  onSuccess,
  onStateError,
}: ProfesorEstadoActionProps) {
  const isActivo = profesor.estado === 'activo';
  const label = isActivo ? 'Dar de baja' : 'Reactivar';
  const [errorMessage, setErrorMessage] = useState('');
  const deactivate = useDeactivateProfesor();
  const reactivate = useReactivateProfesor();

  async function confirm() {
    try {
      if (isActivo) {
        await deactivate.mutateAsync(profesor.id);
        onSuccess('El profesor fue dado de baja correctamente.');
      } else {
        const result = await reactivate.mutateAsync(profesor.id);
        onSuccess(result.mensaje);
      }
    } catch (error) {
      const message = getProfesorErrorMessage(
        error,
        'No se pudo completar la acción.',
      );
      setErrorMessage(message);
      if (isProfesorStateError(error)) onStateError(message);
      throw error;
    }
  }

  const alumnosAfectados =
    profesor.cantidadAlumnos === 1
      ? '1 alumno activo quedará sin profesor.'
      : profesor.cantidadAlumnos + ' alumnos activos quedarán sin profesor.';

  return (
    <ConfirmationDialog
      trigger={
        <IconButton
          icon={isActivo ? UserMinus : UserCheck}
          label={label + ' a ' + profesor.nombre}
          tooltip={label}
          className={
            isActivo
              ? 'text-red-400 hover:bg-red-400/10 hover:text-red-300'
              : 'text-lime-accent hover:bg-lime-accent/10 hover:text-lime-accent'
          }
        />
      }
      destructive={isActivo}
      title={label + ' a ' + profesor.nombre}
      description={
        isActivo
          ? alumnosAfectados
          : 'Se habilitará la cuenta existente. Los alumnos seguirán desasignados.'
      }
      confirmLabel={label}
      onConfirm={confirm}
      errorMessage={errorMessage}
      getErrorMessage={(error) =>
        getProfesorErrorMessage(error, 'No se pudo completar la acción.')
      }
    />
  );
}
