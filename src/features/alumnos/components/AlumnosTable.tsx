import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { AlumnoNomina } from '../types';
import { AlumnoEstadoAction } from './AlumnoEstadoAction';

interface AlumnosTableProps {
  alumnos: AlumnoNomina[];
  onEdit: (alumno: AlumnoNomina) => void;
  onAssign: (alumno: AlumnoNomina) => void;
  onStateSuccess: (mensaje: string) => void;
  onStateError: (mensaje: string) => void;
}

function formatFechaNacimiento(fecha: string) {
  return fecha.split('-').reverse().join('/');
}

export function AlumnosTable({
  alumnos,
  onEdit,
  onAssign,
  onStateSuccess,
  onStateError,
}: AlumnosTableProps) {
  return (
    <Table
      caption="Nómina de alumnos"
      headers={[
        'Nombre',
        'DNI',
        'Teléfono',
        'Fecha de nacimiento',
        'Fecha de ingreso',
        'Email',
        'Observaciones',
        'Profesor asignado',
        'Estado',
        'Acciones',
      ]}
      rows={alumnos.map((alumno) => {
        const activo = alumno.activo;
        const observaciones = alumno.observaciones?.trim() || null;
        return {
          id: alumno.id,
          cells: [
            alumno.nombre,
            alumno.numeroDocumento,
            <span key="telefono" className="whitespace-nowrap">
              {alumno.numeroTelefono}
            </span>,
            formatFechaNacimiento(alumno.fechaNacimiento),
            <time key="ingreso" dateTime={alumno.fechaIngreso}>
              {formatFechaArgentina(alumno.fechaIngreso)}
            </time>,
            <span key="email" className="break-all">
              {alumno.email}
            </span>,
            observaciones ? (
              <span key="observaciones" className="block max-w-56 break-words">
                {observaciones}
              </span>
            ) : (
              <span key="observaciones" className="text-muted">
                Sin observaciones
              </span>
            ),
            alumno.profesorAsignado ? (
              alumno.profesorAsignado.nombre
            ) : (
              <span key="profesor" className="text-muted">
                Sin profesor
              </span>
            ),
            <Badge key="estado" variant={activo ? 'default' : 'secondary'}>
              {activo ? 'Activo' : 'De baja'}
            </Badge>,
            <div key="acciones" className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                size="sm"
                aria-label={'Modificar a ' + alumno.nombre}
                onClick={() => onEdit(alumno)}
              >
                Modificar
              </Button>
              {alumno.activo && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={
                    (alumno.profesorAsignado
                      ? 'Reasignar profesor a '
                      : 'Asignar profesor a ') + alumno.nombre
                  }
                  onClick={() => onAssign(alumno)}
                >
                  {alumno.profesorAsignado
                    ? 'Reasignar profesor'
                    : 'Asignar profesor'}
                </Button>
              )}
              <AlumnoEstadoAction
                key={alumno.id + '-' + (alumno.activo ? 'activo' : 'baja')}
                alumno={alumno}
                onSuccess={onStateSuccess}
                onStateError={onStateError}
              />
            </div>,
          ],
        };
      })}
    />
  );
}
