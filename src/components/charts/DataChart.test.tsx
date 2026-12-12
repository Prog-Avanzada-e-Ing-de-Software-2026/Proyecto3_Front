import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import DataChart from './DataChart';

it('HU 11 · no representa una asistencia en cero como una barra positiva', async () => {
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

  render(
    <DataChart
      kind="bar"
      title="Entrenamientos por semana"
      unit="Entrenamientos"
      data={[{ label: '23/11 – 29/11', value: 0 }]}
    />,
  );

  const grafico = await screen.findByRole('application');
  const barra = grafico.querySelector('rect.recharts-rectangle');
  expect(barra ? Number(barra.getAttribute('height')) : 0).toBe(0);
});
