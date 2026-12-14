import { Pencil, UserRoundCog } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { IconButton } from '../../../components/ui/IconButton';
import { Table } from '../../../components/ui/Table';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { AlumnoNomina } from '../types';
import { AlumnoEstadoAction } from './AlumnoEstadoAction';
import { AlumnoObservaciones } from './AlumnoObservaciones';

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
              <AlumnoObservaciones
                key="observaciones"
                observaciones={alumno.observaciones}
                variant="dialog"
                nombreAlumno={alumno.nombre}
                className="max-w-56"
              />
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
              <IconButton
                icon={Pencil}
                label={'Modificar a ' + alumno.nombre}
                tooltip="Modificar"
                onClick={() => onEdit(alumno)}
              />
              {alumno.activo && (
                <IconButton
                  icon={UserRoundCog}
                  label={
                    (alumno.profesorAsignado
                      ? 'Reasignar profesor a '
                      : 'Asignar profesor a ') + alumno.nombre
                  }
                  tooltip={
                    alumno.profesorAsignado
                      ? 'Reasignar profesor'
                      : 'Asignar profesor'
                  }
                  onClick={() => onAssign(alumno)}
                />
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
