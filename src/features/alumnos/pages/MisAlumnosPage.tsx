import { CircleCheck, SearchX, Users } from 'lucide-react';
import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { Field, FieldLabel } from '../../../components/ui/forms/Field';
import { Pagination } from '../../../components/pagination/Pagination';
import { usePagination } from '../../../components/pagination/usePagination';
import type { PlanDetalle } from '../../planes';
import { AlumnoFicha } from '../components/AlumnoFicha';
import { AlumnoRows } from '../components/AlumnoRows';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';

export function MisAlumnosPage() {
  const [nombre, setNombre] = useState('');
  const [nombreAplicado, setNombreAplicado] = useState('');
  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] =
    useState<AlumnoAsignado | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const { page, limit, goToPage, changeLimit } = usePagination(10);
  const { data, isLoading, isError, error, refetch } = useAlumnosAsignados({
    nombre: nombreAplicado,
    incluirInactivos,
    page,
    limit,
  });

  function buscar(valor: string) {
    setNombreAplicado(valor.trim());
    goToPage(1);
  }

  function cambiarInactivos(valor: boolean) {
    setIncluirInactivos(valor);
    goToPage(1);
  }

  function abrirAlumno(alumno: AlumnoAsignado) {
    setMensajeExito(null);
    setAlumnoSeleccionado(alumno);
  }

  function registrarPlan(plan: PlanDetalle) {
    setAlumnoSeleccionado(null);
    setMensajeExito(
      `Se registró el plan N.º ${plan.numeroPlan} para ${plan.alumno.nombre}.`,
    );
  }

  if (alumnoSeleccionado) {
    return (
      <AlumnoFicha
        alumno={alumnoSeleccionado}
        onVolver={() => setAlumnoSeleccionado(null)}
        onPlanRegistrado={registrarPlan}
      />
    );
  }

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Mis alumnos</h1>
      {mensajeExito && (
        <Alert className="mb-5">
          <CircleCheck aria-hidden="true" className="text-lime-accent" />
          <AlertTitle>Plan registrado</AlertTitle>
          <AlertDescription>{mensajeExito}</AlertDescription>
        </Alert>
      )}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <Field className="w-full max-w-md flex-1">
          <FieldLabel htmlFor="alumnos-busqueda">Buscar por nombre</FieldLabel>
          <Input
            id="alumnos-busqueda"
            type="search"
            enterKeyHint="search"
            value={nombre}
            onChange={(event) => setNombre(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              buscar(event.currentTarget.value);
            }}
            placeholder="Escribí un nombre"
          />
        </Field>

        <label
          htmlFor="alumnos-inactivos"
          className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-lime-accent px-3 py-1.5 text-sm font-medium text-canvas transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-accent hover:bg-lime-accent/90"
        >
          Mostrar inactivos
          <input
            id="alumnos-inactivos"
            type="checkbox"
            className="size-4 accent-canvas"
            checked={incluirInactivos}
            onChange={(event) => cambiarInactivos(event.target.checked)}
          />
        </label>
      </div>

      {isLoading && <output className="block">Buscando alumnos…</output>}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>No se pudieron cargar los alumnos</AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {error instanceof Error
                ? error.message
                : 'Volvé a intentar en unos segundos.'}
            </span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <EmptyState
          icon={nombreAplicado ? SearchX : Users}
          title="Sin alumnos"
          description={
            nombreAplicado
              ? 'No encontramos alumnos con ese nombre.'
              : 'Todavía no tenés alumnos asignados.'
          }
          action={
            nombreAplicado ? (
              <Button
                variant="outline"
                onClick={() => {
                  setNombre('');
                  buscar('');
                }}
              >
                <SearchX aria-hidden="true" />
                Limpiar búsqueda
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          <AlumnoRows alumnos={data.items} onAbrir={abrirAlumno} />
          <div className="mt-5">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={goToPage}
              pageSize={{
                limit,
                options: [10, 20, 50],
                onLimitChange: changeLimit,
              }}
            />
          </div>
        </>
      )}
    </>
  );
}
