import { UserRoundCog } from 'lucide-react';
import { useRef, useState } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import { ProfesorSelector, type ProfesorSeleccionado } from '../../profesores';
import { useAssignProfesor } from '../hooks/useAssignProfesor';
import type { AlumnoNomina } from '../types';
import { getAssignProfesorErrorMessage } from './alumno-errors';

interface AssignProfesorDialogProps {
  alumno: AlumnoNomina;
  onClose: () => void;
  onSaved: (mensaje: string) => void;
}

export function AssignProfesorDialog({
  alumno,
  onClose,
  onSaved,
}: AssignProfesorDialogProps) {
  const [seleccionado, setSeleccionado] = useState<ProfesorSeleccionado | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState('');
  const confirming = useRef(false);
  const assign = useAssignProfesor();

  const profesorActualId = alumno.profesorAsignado?.id ?? null;
  const esMismoProfesor =
    seleccionado !== null && seleccionado.id === profesorActualId;
  const puedeConfirmar =
    seleccionado !== null && !esMismoProfesor && !assign.isPending;

  function handleClose() {
    if (!confirming.current) onClose();
  }

  async function confirmar() {
    if (!seleccionado || esMismoProfesor || confirming.current) return;
    confirming.current = true;
    setErrorMessage('');

    try {
      const result = await assign.mutateAsync({
        id: alumno.id,
        profesorId: seleccionado.id,
      });
      onSaved(result.mensaje);
    } catch (error) {
      setErrorMessage(
        getAssignProfesorErrorMessage(error, 'No se pudo asignar el profesor.'),
      );
    } finally {
      confirming.current = false;
    }
  }

  const accion = alumno.profesorAsignado
    ? 'Reasignar profesor'
    : 'Asignar profesor';

  return (
    <Dialog title={accion} onClose={handleClose}>
      <div className="grid gap-4">
        <dl className="grid gap-3 rounded-xl border border-line bg-surface p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Alumno</dt>
            <dd className="font-medium">{alumno.nombre}</dd>
          </div>
          <div>
            <dt className="text-muted">Profesor actual</dt>
            <dd className="font-medium">
              {alumno.profesorAsignado?.nombre ?? 'Sin profesor'}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted">Profesor nuevo</dt>
            <dd className="font-medium">
              {seleccionado?.nombre ?? 'Sin seleccionar'}
            </dd>
          </div>
        </dl>

        <ProfesorSelector
          value={seleccionado}
          onChange={(profesor) => {
            setSeleccionado(profesor);
            setErrorMessage('');
          }}
          label="Profesor nuevo"
          disabled={assign.isPending}
        />

        {esMismoProfesor && (
          <p className="text-sm text-muted">
            Elegí un profesor distinto del actual.
          </p>
        )}

        {errorMessage && (
          <Alert variant="destructive" role="alert">
            {errorMessage}
          </Alert>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={assign.isPending}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => void confirmar()}
            disabled={!puedeConfirmar}
          >
            <UserRoundCog aria-hidden="true" />
            {assign.isPending ? 'Asignando…' : accion}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
