import { Eye } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import type { AlumnoAsignado } from '../types';
import { AlumnoObservaciones } from './AlumnoObservaciones';

interface AlumnoRowsProps {
  alumnos: readonly AlumnoAsignado[];
  onAbrir: (alumno: AlumnoAsignado) => void;
}

export function AlumnoRows({ alumnos, onAbrir }: AlumnoRowsProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {alumnos.map((alumno) => (
        <li key={alumno.id}>
          <Card className="p-0">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="font-medium">{alumno.nombre}</span>
                  <Badge variant={alumno.activo ? 'default' : 'outline'}>
                    {alumno.activo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </span>
                <AlumnoObservaciones
                  observaciones={alumno.observaciones}
                  variant="inline"
                  nombreAlumno={alumno.nombre}
                  className="text-sm text-muted"
                />
              </span>
              <Button type="button" size="sm" onClick={() => onAbrir(alumno)}>
                <Eye aria-hidden="true" />
                Ver ficha
              </Button>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
