import { CircleAlert, CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import type { PlanDetalle } from '../types';

interface PlanBuilderMessagesProps {
  cargandoCopia: boolean;
  errorCopia: boolean;
  onEmpezarDesdeCero: () => void;
  errorRoot?: string;
  registrado: PlanDetalle | null;
  alumnoNombre: string;
  modoEdicion?: boolean;
}

export function PlanBuilderMessages({
  cargandoCopia,
  errorCopia,
  onEmpezarDesdeCero,
  errorRoot,
  registrado,
  alumnoNombre,
  modoEdicion = false,
}: PlanBuilderMessagesProps) {
  return (
    <>
      {cargandoCopia && (
        <output className="block">Cargando plan para copiar…</output>
      )}

      {errorCopia && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" className="text-red-300" />
          <AlertTitle>No se pudo cargar el plan de origen</AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>Podés empezar desde cero y cargar el plan manualmente.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onEmpezarDesdeCero}
            >
              Empezar desde cero
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {errorRoot && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" className="text-red-300" />
          <AlertTitle>
            {modoEdicion
              ? 'No se pudo modificar el plan'
              : 'No se pudo registrar el plan'}
          </AlertTitle>
          <AlertDescription>{errorRoot}</AlertDescription>
        </Alert>
      )}

      {registrado && (
        <Alert>
          <CircleCheck aria-hidden="true" className="text-lime-accent" />
          <AlertTitle>
            {modoEdicion ? 'Plan modificado correctamente' : 'Plan registrado'}
          </AlertTitle>
          <AlertDescription className="grid gap-2">
            <span>
              {modoEdicion ? (
                <>
                  Se actualizó el plan N.º {registrado.numeroPlan} para{' '}
                  {alumnoNombre}.
                </>
              ) : (
                <>
                  Se registró el plan N.º {registrado.numeroPlan} para{' '}
                  {alumnoNombre}.
                </>
              )}
            </span>
            <Link className="text-lime-accent underline" to="/mis-alumnos">
              Volver a mis alumnos
            </Link>
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}
