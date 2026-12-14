import { ChartNoAxesCombined, List } from 'lucide-react';
import {
  lazy,
  Suspense,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { Button } from '../../../components/ui/Button';
import { LoadingCard } from '../../../components/feedback/LoadingCard';

const DataChart = lazy(() => import('../../../components/charts/DataChart'));
export function ListaGrafico({
  chart,
  controles,
  children,
}: {
  chart: ComponentProps<typeof DataChart>;
  controles?: ReactNode;
  children: ReactNode;
}) {
  const [grafico, setGrafico] = useState(false);
  return (
    <div className="grid min-w-0 gap-3">
      <fieldset className="flex flex-wrap gap-2" aria-label="Formato">
        <Button
          size="sm"
          variant={grafico ? 'outline' : 'default'}
          aria-pressed={!grafico}
          onClick={() => setGrafico(false)}
        >
          <List aria-hidden="true" />
          Lista
        </Button>
        <Button
          size="sm"
          variant={grafico ? 'default' : 'outline'}
          aria-pressed={grafico}
          onClick={() => setGrafico(true)}
        >
          <ChartNoAxesCombined aria-hidden="true" />
          Gráfico
        </Button>
      </fieldset>
      {grafico ? (
        <>
          {controles}
          <Suspense fallback={<LoadingCard message="Cargando gráfico…" />}>
            <DataChart {...chart} />
          </Suspense>
        </>
      ) : (
        children
      )}
    </div>
  );
}
