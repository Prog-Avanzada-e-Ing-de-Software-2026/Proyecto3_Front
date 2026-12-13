import { CalendarClock, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import {
  Field,
  FieldError,
  FieldLabel,
} from '../../../components/ui/forms/Field';
import { Table } from '../../../components/ui/Table';
import { useAlumnosSeguimiento } from '../../planes';
import { ApiError } from '../../../lib/apiError';

function formatFechaFin(fechaFin: string | null): string {
  if (!fechaFin) return '—';
  const iso = fechaFin.slice(0, 10);
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) return '—';
  return `${day}/${month}/${year}`;
}

export function AlumnosSeguimientoPage() {
  const [dias, setDias] = useState(7);
  const [diasTexto, setDiasTexto] = useState('7');
  const [diasInvalido, setDiasInvalido] = useState(false);
  const { data, isLoading, isError, error, refetch } =
    useAlumnosSeguimiento(dias);

  function applyDias() {
    const normalized = diasTexto.trim();
    const parsed = Number(normalized);
    const isValid =
      normalized !== '' &&
      Number.isInteger(parsed) &&
      parsed >= 1 &&
      parsed <= 365;

    if (isValid) {
      setDias(parsed);
      setDiasTexto(String(parsed));
      setDiasInvalido(false);
    } else {
      setDiasTexto(String(dias));
      setDiasInvalido(true);
    }
  }

  const items = data?.items ?? [];
  const isAccessError =
    error instanceof ApiError && (error.status === 401 || error.status === 403);

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Alumnos sin plan o por vencer</h1>

      <Field className="mb-5 w-full max-w-xs" data-invalid={diasInvalido}>
        <FieldLabel htmlFor="seguimiento-dias">Horizonte de días</FieldLabel>
        <Input
          id="seguimiento-dias"
          type="number"
          min={1}
          max={365}
          step={1}
          value={diasTexto}
          aria-invalid={diasInvalido}
          aria-describedby={diasInvalido ? 'seguimiento-dias-error' : undefined}
          onChange={(event) => setDiasTexto(event.target.value)}
          onBlur={applyDias}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              applyDias();
            }
          }}
        />
        <FieldError id="seguimiento-dias-error">
          {diasInvalido ? 'Ingresá un número entero entre 1 y 365 días.' : null}
        </FieldError>
      </Field>

      {isLoading && <output className="block">Cargando alumnos…</output>}

      {isError && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" className="text-red-300" />
          <AlertTitle>
            {isAccessError
              ? 'Acceso denegado o sesión expirada'
              : 'No se pudieron cargar los alumnos'}
          </AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {isAccessError
                ? 'Verificá tu sesión o permisos e intentá de nuevo.'
                : (error instanceof Error && error.message) ||
                  'Volvé a intentar en unos segundos.'}
            </span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <EmptyState icon={CalendarClock} title="Sin alumnos en seguimiento" />
      )}

      {!isLoading && !isError && items.length > 0 && (
        <Table
          caption="Alumnos en seguimiento"
          headers={['Alumno', 'Estado', 'Fecha de fin']}
          rows={items.map((item) => ({
            id: item.alumno.id,
            cells: [
              item.alumno.nombre,
              item.estado === 'sin_plan' ? (
                <Badge key="estado" variant="destructive">
                  Sin plan
                </Badge>
              ) : (
                <Badge key="estado" variant="secondary">
                  Por terminar
                </Badge>
              ),
              formatFechaFin(item.fechaFin),
            ],
          }))}
        />
      )}
    </>
  );
}
