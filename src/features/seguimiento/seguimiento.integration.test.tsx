import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { api } from '../../lib/api';
import App from '../../App';
import { AuthContext } from '../auth/context/AuthContext';

export const marca = { fecha: '2026-12-01T01:00:00Z', cantidad: 8, peso: 60 };
const ejercicio = {
  id: 9,
  nombre: 'Remo',
  unidad: 'repeticiones',
  categoria: 'Fuerza',
};
export const fechaVisible = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  dateStyle: 'medium',
}).format(new Date(marca.fecha));
const page = (items: unknown[]) => ({
  items,
  page: 1,
  limit: 10,
  totalPages: 1,
});

export function renderSeguimiento(
  responses: Record<string, unknown> = {},
  rol = 'Alumno',
) {
  const get = vi
    .spyOn(api, 'get')
    .mockImplementation(async <T,>(url: string) => {
      const data: Record<string, unknown> = {
        '/alumnos/me': { id: 42 },
        '/alumnos/asignados': page([
          { id: 42, nombre: 'Ana Gil', activo: true },
          { id: 51, nombre: 'Leo Paz', activo: true },
        ]),
        '/planes': page([]),
        '/ejercicios': page([ejercicio]),
        '/seguimiento/asistencias/42': { fechas: [marca.fecha, marca.fecha] },
        '/seguimiento/asistencias/51': { fechas: [] },
        ...responses,
      };
      const result = data[url];
      if (result instanceof Error) throw result;
      if (!result) throw new ApiError('No disponible', 404);
      return result as T;
    });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext
        value={{
          user: { id: 7, email: 'rol@example.test', rol, permisos: [] },
          isLoading: false,
          error: null,
          logout: vi.fn<() => Promise<void>>(),
          updateSession: vi.fn<() => void>(),
        }}
      >
        <MemoryRouter
          initialEntries={[
            rol === 'Profesor' ? '/mis-alumnos' : '/seguimiento',
          ]}
        >
          <App />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  );
  return get;
}

export async function selectEjercicio(section: string) {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: section }));
  if (!screen.queryByRole('dialog', { name: 'Elegir ejercicio' })) {
    await user.click(screen.getByRole('button', { name: 'Elegir ejercicio' }));
  }
  await user.type(screen.getByRole('searchbox', { name: 'Nombre' }), 'Remo');
  await user.click(screen.getByRole('button', { name: 'Buscar' }));
  await user.click(
    await screen.findByRole('button', { name: 'Seleccionar Remo' }),
  );
}
import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/apiError';
import { mockNativeDialog } from '../../test/mockNativeDialog';

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

it('HU 12 y HU 13 · permite reabrir el selector desde el estado vacío', async () => {
  renderSeguimiento();
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Récord' }));
  await user.click(screen.getByRole('button', { name: /^Cerrar$/ }));
  expect(
    screen.getByText('Seleccioná un ejercicio para ver el récord'),
  ).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Elegir ejercicio' }));
  expect(
    screen.getByRole('dialog', { name: 'Elegir ejercicio' }),
  ).toBeVisible();
});

it('HU 11 · consulta al perfil, conserva asistencias repetidas y rechaza rangos inválidos', async () => {
  const get = renderSeguimiento();
  expect(await screen.findAllByText(fechaVisible)).toHaveLength(2);
  expect(get.mock.calls.map(([url]) => url)).toEqual([
    '/alumnos/me',
    '/seguimiento/asistencias/42',
  ]);
  const user = userEvent.setup();
  fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '' } });
  await user.click(screen.getByRole('button', { name: 'Aplicar' }));
  expect(screen.getByLabelText('Desde')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  fireEvent.change(screen.getByLabelText('Desde'), {
    target: { value: '01/01/2099' },
  });
  await user.click(screen.getByRole('button', { name: 'Aplicar' }));
  expect(screen.getByLabelText('Hasta')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  expect(get).toHaveBeenCalledTimes(2);
});

it('HU 11 · conserva los intervalos en cero y permite desplegar las fechas', async () => {
  const user = userEvent.setup();
  const get = renderSeguimiento({
    '/seguimiento/asistencias/42': {
      fechas: [marca.fecha],
      agrupacion: [{ desde: '2026-11-23', hasta: '2026-11-29', cantidad: 0 }],
    },
  });
  await screen.findByText(fechaVisible);
  await user.selectOptions(screen.getByLabelText('Agrupar por'), 'semana');
  expect(await screen.findByText('0')).toBeVisible();
  await user.click(screen.getByText('Ver fechas de asistencia'));
  expect(screen.getByText(fechaVisible)).toBeVisible();
  expect(get).toHaveBeenLastCalledWith(
    '/seguimiento/asistencias/42',
    expect.objectContaining({
      params: expect.objectContaining({ agruparPor: 'semana' }),
    }),
  );
});

it('HU 11 · abre solo al titular seleccionado y cambia de ficha', async () => {
  const user = userEvent.setup();
  const get = renderSeguimiento({}, 'Profesor');
  async function openFicha(nombre: string) {
    const row = (await screen.findByText(nombre)).closest('li')!;
    await user.click(within(row).getByRole('button', { name: 'Ver ficha' }));
    await user.click(screen.getByRole('tab', { name: 'Seguimiento' }));
  }
  await openFicha('Ana Gil');
  expect(await screen.findAllByText(fechaVisible)).toHaveLength(2);
  await user.click(
    screen.getByRole('button', { name: 'Volver a mis alumnos' }),
  );
  await openFicha('Leo Paz');
  expect(
    await screen.findByText('Sin entrenamientos en el período'),
  ).toBeVisible();
  expect(screen.queryByText(fechaVisible)).toBeNull();
  expect(
    get.mock.calls
      .map(([url]) => url)
      .filter((url) => url.startsWith('/seguimiento')),
  ).toEqual(['/seguimiento/asistencias/42', '/seguimiento/asistencias/51']);
});

it.each([
  [{ record: marca }, '8 repeticiones'],
  [{ record: null }, 'El alumno todavía no realizó este ejercicio.'],
  [new ApiError('Baja', 404), 'El ejercicio ya no está disponible.'],
])(
  'HU 12 · presenta la respuesta de récord del ejercicio seleccionado',
  async (response, visible) => {
    const get = renderSeguimiento({ '/seguimiento/record/42/9': response });
    await selectEjercicio('Récord');
    expect(await screen.findByText(visible as string)).toBeVisible();
    expect(get).toHaveBeenLastCalledWith(
      '/seguimiento/record/42/9',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  },
);

it('HU 13 · conserva la variación entre sesiones aunque haya un solo punto agrupado', async () => {
  const get = renderSeguimiento({
    '/seguimiento/evolucion/42/9': {
      series: [marca],
      primera: marca,
      ultima: { ...marca, cantidad: 9, peso: 65 },
      variacion: { cantidad: 1, peso: 5 },
    },
  });
  await selectEjercicio('Evolución');
  await userEvent.selectOptions(screen.getByLabelText('Agrupar por'), 'mes');
  expect(await screen.findByText('+5 kg')).toBeVisible();
  expect(screen.getByText('+1 repeticiones')).toBeVisible();
  expect(get).toHaveBeenLastCalledWith(
    '/seguimiento/evolucion/42/9',
    expect.objectContaining({
      params: expect.objectContaining({ agruparPor: 'mes' }),
    }),
  );
});

it.each([
  [
    { series: [], primera: null, ultima: null, variacion: null },
    'Sin registros en el período',
  ],
  [
    {
      series: [{ ...marca, peso: null }],
      primera: marca,
      ultima: marca,
      variacion: null,
    },
    'Se necesitan dos entrenamientos para comparar.',
  ],
])(
  'HU 13 · distingue el período vacío de una única sesión',
  async (response, msg) => {
    renderSeguimiento({ '/seguimiento/evolucion/42/9': response });
    await selectEjercicio('Evolución');
    expect(await screen.findByText(msg as string)).toBeVisible();
  },
);

it.each([
  [60, 'peso'],
  [0, 'cantidad'],
  [null, 'cantidad'],
] as const)(
  'HU 13 · abre el gráfico con la medida correspondiente a una carga de %s',
  async (peso, medida) => {
    const serie = { ...marca, peso };
    const get = renderSeguimiento({
      '/seguimiento/evolucion/42/9': {
        series: [serie],
        primera: serie,
        ultima: serie,
        variacion: null,
      },
    });
    await selectEjercicio('Evolución');
    const grafico = await screen.findByRole('button', { name: 'Gráfico' });
    const consultas = get.mock.calls.length;
    await userEvent.click(grafico);
    const selector = screen.getByLabelText('Medida');
    expect(selector).toHaveValue(medida);
    await userEvent.selectOptions(selector, 'cantidad');
    expect(selector).toHaveValue('cantidad');
    expect(get).toHaveBeenCalledTimes(consultas);
  },
);

it.each([
  [401, 'La sesión venció.'],
  [403, 'No tenés acceso a este seguimiento.'],
  [500, 'No se pudo cargar el seguimiento.'],
] as const)('gestiona el error HTTP %i', async (status, message) => {
  renderSeguimiento({
    '/seguimiento/asistencias/42': new ApiError('Error', status),
  });
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(Boolean(screen.queryByRole('button', { name: 'Reintentar' }))).toBe(
    status === 500,
  );
});
