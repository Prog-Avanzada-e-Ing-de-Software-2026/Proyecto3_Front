import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { AsistenciasSection } from './AsistenciasSection';

beforeAll(async () => {
  await import('../../../components/charts/DataChart');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  [
    'semana',
    '2025-12-29',
    '2026-01-04',
    '29/12 – 04/01',
    'Del 29/12/2025 al 04/01/2026',
  ],
  [
    'mes',
    '2025-01-01',
    '2025-01-31',
    '01/01 – 31/01',
    'Del 01/01/2025 al 31/01/2025',
  ],
  [
    'mes',
    '2026-01-01',
    '2026-01-31',
    '01/01 – 31/01',
    'Del 01/01/2026 al 31/01/2026',
  ],
])(
  'HU 11 · identifica el intervalo de %s entre %s y %s por puntero y teclado',
  async (agrupacion, desde, hasta, abreviado, completo) => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(640);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(260);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
    vi.spyOn(api, 'get').mockResolvedValue({
      fechas: [desde + 'T12:00:00Z'],
      agrupacion: [{ desde, hasta, cantidad: 1 }],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={client}>
        <AsistenciasSection alumnoId={42} />
      </QueryClientProvider>,
    );
    await user.selectOptions(screen.getByLabelText('Agrupar por'), agrupacion);
    await user.click(await screen.findByRole('button', { name: 'Gráfico' }));
    const grafico = await screen.findByRole('application');
    expect(within(grafico).getByText(abreviado)).toBeVisible();
    expect(
      screen.queryByText(completo, { exact: false }),
    ).not.toBeInTheDocument();
    const contenedor = grafico.parentElement!;
    vi.spyOn(contenedor, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 640, 260),
    );
    vi.spyOn(contenedor, 'offsetWidth', 'get').mockReturnValue(640);
    vi.spyOn(contenedor, 'offsetHeight', 'get').mockReturnValue(260);
    fireEvent.mouseMove(contenedor, { clientX: 320, clientY: 100 });
    expect(await screen.findByText(completo, { exact: false })).toBeVisible();
    fireEvent.mouseLeave(contenedor);
    grafico.focus();
    fireEvent.keyDown(grafico, { key: 'ArrowRight' });
    expect(await screen.findByText(completo, { exact: false })).toBeVisible();
  },
);
