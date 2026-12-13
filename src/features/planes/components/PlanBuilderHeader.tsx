import { ArrowLeft, Save } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';

interface PlanBuilderHeaderProps {
  isPending: boolean;
  cargandoCopia: boolean;
  onCancel?: () => void;
  titulo?: string;
}

export function PlanBuilderHeader({
  isPending,
  cargandoCopia,
  onCancel,
  titulo = 'Nuevo plan',
}: PlanBuilderHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {onCancel ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            disabled={isPending}
            aria-label="Volver a mis alumnos"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
        ) : isPending ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled
            aria-label="Volver a mis alumnos"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
        ) : (
          <Button asChild variant="ghost" size="icon">
            <Link to="/mis-alumnos" aria-label="Volver a mis alumnos">
              <ArrowLeft aria-hidden="true" />
            </Link>
          </Button>
        )}
        <h1 className="text-2xl font-bold">{titulo}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isPending || cargandoCopia}>
          <Save aria-hidden="true" />
          {isPending ? 'Guardando…' : 'Guardar'}
        </Button>
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </Button>
        ) : isPending ? (
          <Button type="button" variant="outline" disabled>
            Cancelar
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link to="/mis-alumnos">Cancelar</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
