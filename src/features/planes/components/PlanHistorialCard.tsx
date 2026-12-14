import { Eye } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { formatearPeriodo } from './plan-format';
import type { PlanListado, SituacionPlan } from '../types';

const SITUACION: Record<
  SituacionPlan,
  { etiqueta: string; variante: 'default' | 'secondary' | 'outline' }
> = {
  vigente: { etiqueta: 'Vigente', variante: 'default' },
  futuro: { etiqueta: 'Futuro', variante: 'secondary' },
  finalizado: { etiqueta: 'Finalizado', variante: 'outline' },
};

export function PlanHistorialCard({
  plan,
  onVerPlan,
}: {
  plan: PlanListado;
  onVerPlan: (planId: number) => void;
}) {
  const situacion = SITUACION[plan.situacion];

  return (
    <Card className="gap-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Plan #{plan.numeroPlan} · {plan.objetivo.nombre}
        </h2>
        <Badge variant={situacion.variante}>{situacion.etiqueta}</Badge>
      </div>
      <p className="text-sm text-muted">
        Alumno: <span className="text-cream">{plan.alumno.nombre}</span>
      </p>
      <p className="text-sm text-muted">
        Profesor: <span className="text-cream">{plan.profesor.nombre}</span>
      </p>
      <p className="text-sm text-muted">
        {formatearPeriodo(plan.fechaDesde, plan.fechaHasta)}
      </p>
      <p className="text-sm text-muted">
        {plan.cantidadSemanas} semanas · {plan.cantidadDias}{' '}
        {plan.cantidadDias === 1 ? 'día' : 'días'}
      </p>
      <div>
        <Button type="button" size="sm" onClick={() => onVerPlan(plan.id)}>
          <Eye aria-hidden="true" />
          Ver plan
        </Button>
      </div>
    </Card>
  );
}
