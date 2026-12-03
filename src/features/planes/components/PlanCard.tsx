import { Link } from 'react-router';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { formatearPeriodo } from '../plan-format';
import type { PlanListado } from '../types';

interface PlanCardProps {
  plan: PlanListado;
  puedeCopiar: boolean;
}

export function PlanCard({ plan, puedeCopiar }: PlanCardProps) {
  return (
    <Card className="gap-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Plan #{plan.numeroPlan} · {plan.objetivo.nombre}
        </h2>
        <Badge variant="secondary">{plan.objetivo.nombre}</Badge>
      </div>
      <p className="text-sm text-muted">
        Alumno: <span className="text-cream">{plan.alumno.nombre}</span>
      </p>
      <p className="text-sm text-muted">
        {formatearPeriodo(plan.fechaDesde, plan.fechaHasta)}
      </p>
      <p className="text-sm text-muted">
        {plan.cantidadSemanas} semanas · {plan.cantidadDias}{' '}
        {plan.cantidadDias === 1 ? 'día' : 'días'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link to={`/planes/${plan.id}`}>Ver plan</Link>
        </Button>
        {puedeCopiar ? (
          <Button asChild size="sm" variant="outline">
            <Link
              to={`/planes/nuevo/${plan.alumno.id}`}
              state={{ alumno: plan.alumno, copiaPlanId: plan.id }}
            >
              Copiar
            </Link>
          </Button>
        ) : (
          <Button size="sm" variant="outline" disabled>
            Copiar
          </Button>
        )}
      </div>
    </Card>
  );
}
