import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import type { AlumnoAsignado } from '../types';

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
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2">
                  <span className="font-medium">{alumno.nombre}</span>
                  {!alumno.activo && <Badge variant="outline">Inactivo</Badge>}
                </span>
                {alumno.observaciones && (
                  <span className="text-sm text-muted">
                    {alumno.observaciones}
                  </span>
                )}
              </span>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => onAbrir(alumno)}>
                  Ver planes
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled
                  title="El seguimiento todavía no está implementado."
                >
                  Seguimiento
                </Button>
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
