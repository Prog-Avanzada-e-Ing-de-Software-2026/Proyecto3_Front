import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { HistorialEntrenamientosTable } from './HistorialEntrenamientosTable';

const row = {
  id: 81,
  fecha: '2026-12-02T01:00:00Z',
  plan: { id: 5, numeroPlan: 12 },
};
const firstPage = { items: [row], page: 1, limit: 10, totalPages: 2 };

function renderTable(alumnoId = 42) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const view = (id: number) => (
    <QueryClientProvider client={client}>
      <HistorialEntrenamientosTable alumnoId={id} />
    </QueryClientProvider>
  );
  const rendered = render(view(alumnoId));
  return (id: number) => rendered.rerender(view(id));
}

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

describe('HU 9 · Tabla y detalle de entrenamientos', () => {
  it('pages and filters the backend list, then resets when the alumno changes', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce({ ...firstPage, page: 2 })
      .mockResolvedValueOnce({ ...firstPage, items: [], totalPages: 0 })
      .mockResolvedValueOnce(firstPage);
    const user = userEvent.setup();
    const changeAlumno = renderTable();

    expect(
      await screen.findByRole('cell', { name: '1 dic 2026' }),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/entrenamientos/historial/42', {
      params: { page: 2, limit: 10 },
      signal: expect.any(AbortSignal),
    });

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '31/02/2026' },
    });
    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '01/12/2026' },
    });
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ingresá una fecha válida',
    );
    expect(get).toHaveBeenCalledTimes(2);

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '02/12/2026' },
    });
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'igual o posterior',
    );
    expect(get).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Página 2 de 2')).toBeVisible();

    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '02/12/2026' },
    });
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(
      await screen.findByText('No hay entrenamientos en ese rango.'),
    ).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/entrenamientos/historial/42', {
      params: {
        page: 1,
        limit: 10,
        fechaDesde: '2026-12-02',
        fechaHasta: '2026-12-02',
      },
      signal: expect.any(AbortSignal),
    });

    changeAlumno(43);
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith('/entrenamientos/historial/43', {
        params: { page: 1, limit: 10 },
        signal: expect.any(AbortSignal),
      }),
    );
    expect(screen.getByLabelText('Desde')).toHaveValue('');
  });

  it('resets to page one with the chosen size and keeps the date filter', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce({ ...firstPage, page: 2 })
      .mockResolvedValueOnce({ ...firstPage, limit: 25, totalPages: 1 });
    const user = userEvent.setup();
    renderTable();

    expect(
      await screen.findByRole('combobox', { name: 'Filas por página' }),
    ).toHaveValue('10');
    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '01/12/2026' },
    });
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    await user.click(await screen.findByRole('button', { name: 'Siguiente' }));
    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Filas por página' }),
      '25',
    );

    expect(await screen.findByText('Página 1 de 1')).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/entrenamientos/historial/42', {
      params: { page: 1, limit: 25, fechaDesde: '2026-12-01' },
      signal: expect.any(AbortSignal),
    });
  });

  it('loads details on demand, distinguishes null and zero weights, and restores focus', async () => {
    let resolveDetail!: (detalle: object) => void;
    const pending = new Promise<object>((resolve) => {
      resolveDetail = resolve;
    });
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce(firstPage)
      .mockReturnValueOnce(pending);
    const user = userEvent.setup();
    renderTable();
    const trigger = await screen.findByRole('button', { name: 'Ver detalle' });
    expect(get).toHaveBeenCalledTimes(1);

    await user.click(trigger);
    const detail = within(
      screen.getByRole('dialog', { name: 'Detalle del entrenamiento' }),
    );
    expect(detail.getByRole('status')).toHaveTextContent(
      'Cargando el entrenamiento',
    );
    expect(get).toHaveBeenLastCalledWith('/entrenamientos/81', {
      signal: expect.any(AbortSignal),
    });
    resolveDetail({
      ...row,
      comentario: 'Buena técnica',
      ejercicios: [
        {
          nombre: 'Sentadilla',
          categoria: 'Fuerza',
          foto: 'https://example.test/sentadilla.png',
          series: [
            { cantidad: 8, peso: null },
            { cantidad: 6, peso: 0 },
          ],
        },
      ],
    });
    expect(await detail.findByText('Buena técnica')).toBeVisible();
    expect(detail.getByRole('cell', { name: '—' })).toBeVisible();
    expect(detail.getByRole('cell', { name: '0 kg' })).toBeVisible();
    expect(detail.queryByRole('img')).toBeNull();
    await user.click(detail.getByText('Ver foto'));
    expect(
      await detail.findByRole('img', { name: 'Foto de Sentadilla' }),
    ).toBeVisible();
    await user.click(detail.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it.each([
    [403, 'No tenés acceso a este entrenamiento.'],
    [404, 'Este entrenamiento ya no está disponible.'],
  ])('shows an unavailable detail for status %s', async (status, message) => {
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce(firstPage)
      .mockRejectedValueOnce(
        new ApiError('Detalle no disponible', status, { kind: 'http' }),
      );
    renderTable();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Ver detalle' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.getByRole('cell', { name: 'Plan 12' })).toBeVisible();
  });
});
