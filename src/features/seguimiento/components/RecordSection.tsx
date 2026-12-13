import { Trophy } from 'lucide-react';
import { LoadingCard } from '../../../components/feedback/LoadingCard';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { Ejercicio } from '../../ejercicios';
import { useRecord } from '../hooks/useRecord';
import { SeguimientoError } from './SeguimientoError';
import { MejoresSeriesTable } from './MejoresSeriesTable';
export function RecordSection({
  alumnoId,
  ejercicio,
}: {
  alumnoId: number;
  ejercicio: Ejercicio;
}) {
  const consulta = useRecord(alumnoId, ejercicio.id);
  if (consulta.isPending) return <LoadingCard message="Cargando récord…" />;
  if (consulta.isError)
    return (
      <SeguimientoError
        ejercicio
        error={consulta.error}
        onRetry={() => void consulta.refetch()}
      />
    );
  const { record } = consulta.data;
  if (!record)
    return (
      <EmptyState
        icon={Trophy}
        title="Sin récord histórico"
        description="El alumno todavía no realizó este ejercicio."
      />
    );
  return (
    <section className="grid gap-3">
      <h3 className="font-semibold">Récord histórico</h3>
      <MejoresSeriesTable
        titulo="Mejor serie histórica"
        mejoresSeries={[record]}
        unidad={ejercicio.unidad}
      />
    </section>
  );
}
