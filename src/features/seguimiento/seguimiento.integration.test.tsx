import { formatFechaArgentina } from '../../lib/formatFechaArgentina';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { api } from '../../lib/api';
import App from '../../App';
import { AuthContext } from '../auth/context/AuthContext';

export const mejorSerie = {
  fecha: '2026-12-01T01:00:00Z',
  cantidad: 8,
  peso: 60,
};
const ejercicio = {
  id: 9,
  nombre: 'Remo',
  unidad: 'repeticiones',
  categoria: 'Fuerza',
};
export const fechaVisible = 'Lunes, 30 de noviembre de 2026';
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
        '/seguimiento/asistencias/42': {
          fechas: [mejorSerie.fecha, mejorSerie.fecha],
        },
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
  const router = createMemoryRouter([{ path: '*', element: <App /> }], {
    initialEntries: [rol === 'Profesor' ? '/mis-alumnos' : '/seguimiento'],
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
        <RouterProvider router={router} />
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
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/apiError';
import { mockNativeDialog } from '../../test/mockNativeDialog';

mockNativeDialog();
beforeAll(async () => {
  await import('../../components/charts/DataChart');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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

it('HU 12 y HU 13 · ofrece información sin elegir ejercicio y sin resultados', async () => {
  renderSeguimiento({ '/seguimiento/record/42/9': { record: null } });
  const user = userEvent.setup();
  await screen.findByRole('button', { name: 'Asistencias' });
  expect(
    screen.queryByRole('button', { name: /Información sobre/ }),
  ).not.toBeInTheDocument();
  for (const seccion of ['Récord', 'Evolución'] as const) {
    await user.click(screen.getByRole('button', { name: seccion }));
    const selector = screen.getByRole('dialog', { name: 'Elegir ejercicio' });
    await user.click(within(selector).getByRole('button', { name: 'Cerrar' }));
    const consulta = seccion.toLowerCase();
    const otra = seccion === 'Récord' ? 'evolución' : 'récord';
    expect(
      screen.queryByRole('button', { name: `Información sobre ${otra}` }),
    ).not.toBeInTheDocument();
    await user.click(
      await screen.findByRole('button', {
        name: `Información sobre ${consulta}`,
      }),
    );
    expect(
      screen.getByRole('dialog', { name: `Información sobre ${consulta}` }),
    ).toBeVisible();
    expect(
      screen.queryByRole('dialog', { name: 'Elegir ejercicio' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
  }
  await selectEjercicio('Récord');
  expect(await screen.findByText('Sin récord histórico')).toBeVisible();
  await user.click(
    screen.getByRole('button', { name: 'Información sobre récord' }),
  );
  expect(
    screen.getByRole('dialog', { name: 'Información sobre récord' }),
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
      fechas: [mejorSerie.fecha],
      agrupacion: [{ desde: '2026-11-23', hasta: '2026-11-29', cantidad: 0 }],
    },
  });
  await screen.findByText(fechaVisible);
  await user.selectOptions(screen.getByLabelText('Agrupar por'), 'semana');
  expect(await screen.findByText('0')).toBeVisible();
  await user.click(screen.getByText(/Ver fechas de asistencia/));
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
  [{ record: mejorSerie }, '8 repeticiones'],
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

it('HU 13 · muestra los extremos reales aunque haya un solo punto agrupado', async () => {
  // jsdom carece de layout; Recharts mide el contenedor al montar el gráfico.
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
  const get = renderSeguimiento({
    '/seguimiento/evolucion/42/9': {
      series: [
        {
          ...mejorSerie,
          peso: 70,
          intervalo: { desde: '2026-11-10', hasta: '2026-11-30' },
        },
      ],
      primera: mejorSerie,
      ultima: { ...mejorSerie, cantidad: 9, peso: 65 },
    },
  });
  await selectEjercicio('Evolución');
  const tabla = () =>
    screen.getByRole('table', { name: 'Mejores series del período' });
  const fecha = formatFechaArgentina(mejorSerie.fecha);
  await screen.findByRole('cell', { name: fecha });

  get.mockResolvedValueOnce({
    series: [
      {
        ...mejorSerie,
        intervalo: { desde: '2026-11-30', hasta: '2026-12-01' },
      },
    ],
    primera: mejorSerie,
    ultima: mejorSerie,
  });
  const agrupar = screen.getByLabelText('Agrupar por');
  await userEvent.selectOptions(agrupar, 'semana');
  await screen.findByText('Semana · 30/11/2026 al 01/12/2026');
  expect(within(tabla()).getByText(fecha)).toBeVisible();

  await userEvent.selectOptions(agrupar, 'mes');
  await screen.findByText('Mes · 10/11/2026 al 30/11/2026');
  expect(within(tabla()).getByText(fecha)).toBeVisible();
  expect(
    (await screen.findByText('Mejor serie del primer entrenamiento'))
      .nextElementSibling,
  ).toHaveTextContent('8 repeticiones · 60 kg');
  expect(
    screen.getByText('Mejor serie del último entrenamiento').nextElementSibling,
  ).toHaveTextContent('9 repeticiones · 65 kg');
  await userEvent.click(screen.getByRole('button', { name: 'Gráfico' }));
  const grafico = await screen.findByRole('application');
  const intervalo = `${fecha} · Del 10/11/2026 al 30/11/2026`;
  expect(screen.queryByText(intervalo)).not.toBeInTheDocument();
  const contenedor = grafico.parentElement!;
  vi.spyOn(contenedor, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 640, 260),
  );
  vi.spyOn(contenedor, 'offsetWidth', 'get').mockReturnValue(640);
  vi.spyOn(contenedor, 'offsetHeight', 'get').mockReturnValue(260);
  fireEvent.mouseMove(contenedor, { clientX: 320, clientY: 100 });
  expect(await screen.findByText(intervalo)).toBeVisible();
  fireEvent.mouseLeave(contenedor);
  fireEvent.keyDown(grafico, { key: 'ArrowRight' });
  expect(await screen.findByText(intervalo)).toBeVisible();
  expect(get).toHaveBeenLastCalledWith(
    '/seguimiento/evolucion/42/9',
    expect.objectContaining({
      params: expect.objectContaining({ agruparPor: 'mes' }),
    }),
  );
});

it.each([
  [{ series: [], primera: null, ultima: null }, 'Sin registros en el período'],
  [
    {
      series: [{ ...mejorSerie, peso: null }],
      primera: mejorSerie,
      ultima: mejorSerie,
    },
    'Mejor serie del último entrenamiento',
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
    const serie = { ...mejorSerie, peso };
    const get = renderSeguimiento({
      '/seguimiento/evolucion/42/9': {
        series: [serie],
        primera: serie,
        ultima: serie,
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
