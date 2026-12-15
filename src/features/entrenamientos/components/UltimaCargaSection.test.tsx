import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { UltimaCargaSection } from './UltimaCargaSection';

const ejercicio = {
  id: 17,
  nombre: 'Sentadilla con barra',
  categoria: 'Fuerza',
  unidad: 'Repeticiones',
  material: 'Barra',
  descripcion: 'Sentadilla con carga.',
  foto: null,
};
const firstPage = { items: [ejercicio], page: 1, limit: 10, totalPages: 2 };

function renderSection() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <UltimaCargaSection />
    </QueryClientProvider>,
  );
}

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

describe('HU 10 y HU 26 · Consulta de ejercicios y última carga', () => {
  it('waits for a non-empty name, pages the results and gets load only on selection', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce({ ...firstPage, page: 2 })
      .mockResolvedValueOnce({ ...firstPage, limit: 50, totalPages: 1 })
      .mockResolvedValueOnce({
        ultimaCarga: {
          fecha: '2026-12-01T10:30:00Z',
          series: [{ cantidad: 8, peso: 60 }],
        },
      });
    const user = userEvent.setup();
    renderSection();

    await user.click(screen.getByRole('button', { name: 'Elegir ejercicio' }));
    const dialog = within(
      screen.getByRole('dialog', { name: 'Elegir ejercicio' }),
    );
    expect(
      dialog.queryByText('Filtro por categoría no disponible.'),
    ).not.toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
    const input = dialog.getByRole('searchbox', { name: 'Nombre' });
    await user.type(input, '   {Enter}');
    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Ingresá un nombre',
    );
    expect(get).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, '  sentadilla  ');
    expect(get).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');

    expect(await dialog.findByText('Sentadilla con barra')).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/ejercicios', {
      params: { nombre: 'sentadilla', page: 1, limit: 10 },
      signal: expect.any(AbortSignal),
    });
    await user.click(dialog.getByText('Ficha del ejercicio'));
    expect(dialog.getByText('Barra')).toBeVisible();
    expect(dialog.getByText('Sentadilla con carga.')).toBeVisible();
    await user.click(dialog.getByRole('button', { name: 'Siguiente' }));
    expect(await dialog.findByText('Página 2 de 2')).toBeVisible();
    expect(get).toHaveBeenCalledTimes(2);
    await user.selectOptions(
      dialog.getByRole('combobox', { name: 'Filas por página' }),
      '50',
    );
    expect(await dialog.findByText('Página 1 de 1')).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/ejercicios', {
      params: { nombre: 'sentadilla', page: 1, limit: 50 },
      signal: expect.any(AbortSignal),
    });
    await user.click(
      dialog.getByRole('button', { name: 'Seleccionar Sentadilla con barra' }),
    );
    expect(await screen.findByRole('cell', { name: '60 kg' })).toBeVisible();
    expect(screen.getByText('1 dic 2026')).toBeVisible();
    expect(get).toHaveBeenLastCalledWith('/entrenamientos/ultima-carga/17', {
      signal: expect.any(AbortSignal),
    });
  });

  it('discards the previous load after a selection change and shows an empty load separately', async () => {
    const second = { ...ejercicio, id: 32, nombre: 'Sentadilla goblet' };
    let resolveLoad!: (value: object) => void;
    const pendingLoad = new Promise<object>((resolve) => {
      resolveLoad = resolve;
    });
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce({ ...firstPage, items: [ejercicio, second] })
      .mockReturnValueOnce(pendingLoad)
      .mockResolvedValueOnce({ ...firstPage, items: [ejercicio, second] })
      .mockResolvedValueOnce({ ultimaCarga: null });
    const user = userEvent.setup();
    renderSection();

    async function select(name: string) {
      await user.click(
        screen.getByRole('button', {
          name: /elegir ejercicio|cambiar ejercicio/i,
        }),
      );
      await user.type(
        screen.getByRole('searchbox', { name: 'Nombre' }),
        'sentadilla{Enter}',
      );
      await user.click(
        await screen.findByRole('button', { name: `Seleccionar ${name}` }),
      );
    }

    await select(ejercicio.nombre);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Consultando la última carga',
    );
    await select(second.nombre);
    expect(
      await screen.findByText('Todavía no realizaste este ejercicio.'),
    ).toBeVisible();
    resolveLoad({
      ultimaCarga: {
        fecha: '2026-12-01T13:00:00Z',
        series: [{ cantidad: 8, peso: 60 }],
      },
    });
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/entrenamientos/ultima-carga/32',
        expect.anything(),
      ),
    );
    expect(screen.queryByText('60 kg')).toBeNull();
  });

  it('distinguishes an empty search, a catalog error and a failed load', async () => {
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ ...firstPage, items: [], totalPages: 0 })
      .mockRejectedValueOnce(
        new ApiError('Error al buscar', 500, { kind: 'http' }),
      )
      .mockResolvedValueOnce(firstPage)
      .mockRejectedValueOnce(
        new ApiError('Ejercicio no disponible', 404, { kind: 'http' }),
      );
    const user = userEvent.setup();
    renderSection();
    await user.click(screen.getByRole('button', { name: 'Elegir ejercicio' }));
    const input = screen.getByRole('searchbox', { name: 'Nombre' });
    await user.type(input, 'press{Enter}');
    expect(
      await screen.findByText('No se encontraron ejercicios.'),
    ).toBeVisible();
    await user.clear(input);
    await user.type(input, 'sentadilla{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron buscar ejercicios.',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    await user.click(
      await screen.findByRole('button', {
        name: 'Seleccionar Sentadilla con barra',
      }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este ejercicio ya no está disponible.',
    );
  });
});
