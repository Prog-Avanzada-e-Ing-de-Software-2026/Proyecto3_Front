import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import type { AlumnoAsignado } from '../types';

interface AlumnoListProps {
  alumnos: readonly AlumnoAsignado[];
  puedeCrear: boolean;
  puedeVerHistorial: boolean;
}

export function AlumnoList({
  alumnos,
  puedeCrear,
  puedeVerHistorial,
}: AlumnoListProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {alumnos.map((alumno) => (
        <li key={alumno.id}>
          <Card className="p-0">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="font-medium">{alumno.nombre}</span>
              <div className="flex flex-wrap gap-2">
                {puedeVerHistorial && (
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/historial/${alumno.id}`} state={{ alumno }}>
                      Ver historial
                    </Link>
                  </Button>
                )}
                {puedeCrear && (
                  <Button asChild size="sm">
                    <Link to={`/planes/nuevo/${alumno.id}`} state={{ alumno }}>
                      Crear plan
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
