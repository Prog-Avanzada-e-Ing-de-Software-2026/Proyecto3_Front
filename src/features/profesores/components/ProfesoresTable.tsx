import { Pencil } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { IconButton } from '../../../components/ui/IconButton';
import { Table } from '../../../components/ui/Table';
import { formatFechaArgentina } from '../../../lib/formatFechaArgentina';
import type { Profesor } from '../types';
import { ProfesorEstadoAction } from './ProfesorEstadoAction';

interface ProfesoresTableProps {
  profesores: Profesor[];

  onEdit: (profesor: Profesor) => void;
  onSuccess: (mensaje: string) => void;
  onStateError: (mensaje: string) => void;
}

export function ProfesoresTable({
  profesores,

  onEdit,
  onSuccess,
  onStateError,
}: ProfesoresTableProps) {
  return (
    <Table
      caption="Nómina de profesores"
      headers={[
        'Nombre',
        'DNI',
        'Teléfono',
        'Fecha de nacimiento',
        'Fecha de ingreso',
        'Email',
        'Alumnos activos asignados',
        'Estado',
        'Acciones',
      ]}
      rows={profesores.map((profesor) => {
        const isActivo = profesor.estado === 'activo';
        return {
          id: profesor.id,
          cells: [
            profesor.nombre,
            profesor.numeroDocumento,
            <span key="telefono" className="whitespace-nowrap">
              {profesor.numeroTelefono}
            </span>,
            profesor.fechaNacimiento.split('-').reverse().join('/'),
            <time key="ingreso" dateTime={profesor.fechaIngreso}>
              {formatFechaArgentina(profesor.fechaIngreso)}
            </time>,
            profesor.email,
            profesor.cantidadAlumnos,
            <Badge key="estado" variant={isActivo ? 'default' : 'secondary'}>
              {isActivo ? 'Activo' : 'De baja'}
            </Badge>,
            <div key="acciones" className="flex flex-wrap gap-2">
              <IconButton
                icon={Pencil}
                label={'Modificar a ' + profesor.nombre}
                tooltip="Modificar"
                onClick={() => onEdit(profesor)}
              />
              <ProfesorEstadoAction
                key={profesor.estado}
                profesor={profesor}
                onSuccess={onSuccess}
                onStateError={onStateError}
              />
            </div>,
          ],
        };
      })}
    />
  );
}
