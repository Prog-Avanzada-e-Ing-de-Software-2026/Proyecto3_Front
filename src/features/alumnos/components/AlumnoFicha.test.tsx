import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { useEjercicios } from '../../ejercicios/hooks/useEjercicios';
import { useObjetivosPlan } from '../../objetivos-plan/hooks/useObjetivosPlan';
import { useCreatePlan } from '../../planes/hooks/useCreatePlan';
import { useDeletePlan } from '../../planes/hooks/useDeletePlan';
import { usePlanById } from '../../planes/hooks/usePlanById';
import { usePlanes } from '../../planes/hooks/usePlanes';
import { usePlanVigente } from '../../planes/hooks/usePlanVigente';
import { useUpdatePlan } from '../../planes/hooks/useUpdatePlan';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import type { AlumnoAsignado } from '../types';
import { AlumnoFicha } from './AlumnoFicha';

vi.mock('../../seguimiento', () => ({
  SeguimientoAlumno: () => <div>Seguimiento del alumno</div>,
}));
vi.mock('../../entrenamientos', () => ({
  HistorialEntrenamientosTable: () => <div>Entrenamientos del alumno</div>,
}));
vi.mock('../../auth', () => ({
  useCan: () => true,
}));
vi.mock('../hooks/useAlumnosAsignados', () => ({
  useAlumnosAsignados: vi.fn<typeof useAlumnosAsignados>(),
}));
vi.mock('../../planes/hooks/usePlanes', () => ({
  usePlanes: vi.fn<typeof usePlanes>(),
}));
vi.mock('../../planes/hooks/usePlanVigente', () => ({
  usePlanVigente: vi.fn<typeof usePlanVigente>(),
}));
vi.mock('../../planes/hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));
vi.mock('../../planes/hooks/useDeletePlan', () => ({
  useDeletePlan: vi.fn<typeof useDeletePlan>(),
}));
vi.mock('../../planes/hooks/useCreatePlan', () => ({
  useCreatePlan: vi.fn<typeof useCreatePlan>(),
}));
vi.mock('../../planes/hooks/useUpdatePlan', () => ({
  useUpdatePlan: vi.fn<typeof useUpdatePlan>(),
}));
vi.mock('../../objetivos-plan/hooks/useObjetivosPlan', () => ({
  useObjetivosPlan: vi.fn<typeof useObjetivosPlan>(),
}));
vi.mock('../../ejercicios/hooks/useEjercicios', () => ({
  useEjercicios: vi.fn<typeof useEjercicios>(),
}));

mockNativeDialog();

const alumno: AlumnoAsignado = {
  id: 2,
  nombre: 'Sofía Pérez',
  observaciones: null,
  activo: true,
};

const planVigente = {
  id: 9,
  numeroPlan: 3,
  fechaDesde: '2026-10-15',
  fechaHasta: '2026-11-12',
  fechaRegistro: '2026-10-15T10:00:00.000Z',
  comentario: 'Plan base',
  alumno: { id: 2, nombre: 'Sofía Pérez' },
  profesorId: 10,
  objetivo: { id: 3, nombre: 'Fuerza' },
  movilidad: [
    { ejercicioId: 1, nombre: 'Movilidad de cadera', orden: 1, foto: null },
  ],
  core: [{ ejercicioId: 2, nombre: 'Plancha', orden: 1, foto: null }],
  dias: [
    {
      id: 101,
      orden: 1,
      ejercicios: [
        { ejercicioId: 3, nombre: 'Press de banca', orden: 1, foto: null },
      ],
    },
  ],
  prescripcionesSemanales: [1, 2, 3, 4].map((nroSemana) => ({
    nroSemana,
    series: 4,
    cantidadObjetivo: 8,
    rir: 2,
    segundosDeDescanso: 90,
  })),
  situacion: 'vigente',
};

const planCreado = { ...planVigente, id: 20, numeroPlan: 7 };

const sentadilla = {
  id: 1,
  nombre: 'Sentadilla',
  categoria: 'Fuerza',
  material: null,
  unidad: 'Repeticiones',
  descripcion: null,
  foto: null,
};
const plancha = { ...sentadilla, id: 2, nombre: 'Plancha' };
const pesoMuerto = { ...sentadilla, id: 3, nombre: 'Peso muerto' };

function consultaEjercicios(nombre: string | undefined) {
  const texto = (nombre ?? '').toLowerCase();
  const items = texto
    ? [sentadilla, plancha, pesoMuerto].filter((ejercicio) =>
        ejercicio.nombre.toLowerCase().includes(texto),
      )
    : [];
  return {
    data: { items, page: 1, limit: 8, totalPages: items.length ? 1 : 0 },
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useEjercicios>;
}

let createAsync: ReturnType<typeof vi.fn<(input: unknown) => Promise<unknown>>>;
let updateAsync: ReturnType<typeof vi.fn<(input: unknown) => Promise<unknown>>>;
let deleteAsync: ReturnType<typeof vi.fn<(planId: number) => Promise<void>>>;

beforeEach(() => {
  vi.mocked(useAlumnosAsignados).mockReturnValue({
    data: { items: [alumno], page: 1, limit: 100, totalPages: 1 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useAlumnosAsignados>);
  vi.mocked(usePlanes).mockReturnValue({
    data: { items: [], page: 1, limit: 100, totalPages: 0 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanes>);
  vi.mocked(usePlanVigente).mockReturnValue({
    data: undefined,
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanVigente>);
  vi.mocked(usePlanById).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanById>);
  createAsync = vi
    .fn<(input: unknown) => Promise<unknown>>()
    .mockResolvedValue(planCreado);
  vi.mocked(useCreatePlan).mockReturnValue({
    mutateAsync: createAsync,
    isPending: false,
    reset: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useCreatePlan>);
  updateAsync = vi
    .fn<(input: unknown) => Promise<unknown>>()
    .mockResolvedValue(planVigente);
  vi.mocked(useUpdatePlan).mockReturnValue({
    mutateAsync: updateAsync,
    isPending: false,
    reset: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useUpdatePlan>);
  deleteAsync = vi
    .fn<(planId: number) => Promise<void>>()
    .mockResolvedValue(undefined);
  vi.mocked(useDeletePlan).mockReturnValue({
    mutateAsync: deleteAsync,
  } as unknown as ReturnType<typeof useDeletePlan>);
  vi.mocked(useObjetivosPlan).mockReturnValue({
    data: {
      items: [{ id: 3, nombre: 'Fuerza', descripcion: null }],
      page: 1,
      limit: 100,
      totalPages: 1,
    },
    isLoading: false,
    isError: false,
  } as unknown as ReturnType<typeof useObjetivosPlan>);
  vi.mocked(useEjercicios).mockImplementation((params) =>
    consultaEjercicios(params.nombre),
  );
});

function renderizar() {
  const onVolver = vi.fn<() => void>();
  const onPlanRegistrado = vi.fn<(plan: unknown) => void>();
  const router = createMemoryRouter(
    [
      {
        path: '/mis-alumnos',
        element: (
          <AlumnoFicha
            alumno={alumno}
            onVolver={onVolver}
            onPlanRegistrado={onPlanRegistrado}
          />
        ),
      },
      { path: '/', element: <h1>Inicio</h1> },
    ],
    { initialEntries: ['/', '/mis-alumnos'] },
  );
  render(<RouterProvider router={router} />);
  return { router, onVolver, onPlanRegistrado };
}

async function agregarEjercicio(
  user: ReturnType<typeof userEvent.setup>,
  grupo: HTMLElement,
  busqueda: string,
  nombre: string,
) {
  await user.click(within(grupo).getByRole('button', { name: 'Ejercicio' }));
  const dialog = within(
    screen.getByRole('dialog', { name: 'Elegir ejercicio' }),
  );
  await user.type(dialog.getByRole('searchbox', { name: 'Nombre' }), busqueda);
  await user.click(dialog.getByRole('button', { name: 'Buscar' }));
  await user.click(
    await dialog.findByRole('button', { name: `Seleccionar ${nombre}` }),
  );
}

async function abrirPlanConCambios(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Registrar plan' }));
  fireEvent.change(screen.getByLabelText('Fecha desde'), {
    target: { value: '05/01/2099' },
  });
}

describe('AlumnoFicha · salida del constructor de plan', () => {
  it('pide confirmación al volver a mis alumnos con cambios sin guardar', async () => {
    const { onVolver } = renderizar();
    const user = userEvent.setup();
    await abrirPlanConCambios(user);

    await user.click(
      screen.getAllByRole('button', { name: 'Volver a mis alumnos' })[0]!,
    );
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      /se perderá/i,
    );
    await user.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('05/01/2099');
    expect(onVolver).not.toHaveBeenCalled();

    await user.click(
      screen.getAllByRole('button', { name: 'Volver a mis alumnos' })[0]!,
    );
    await user.click(
      await screen.findByRole('button', { name: 'Salir y descartar' }),
    );
    expect(onVolver).toHaveBeenCalledTimes(1);
  });

  it('pide confirmación al cambiar de pestaña con cambios sin guardar', async () => {
    renderizar();
    const user = userEvent.setup();
    await abrirPlanConCambios(user);

    await user.click(screen.getByRole('tab', { name: 'Entrenamientos' }));
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      /se perderá/i,
    );
    await user.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('05/01/2099');

    await user.click(screen.getByRole('tab', { name: 'Entrenamientos' }));
    await user.click(
      await screen.findByRole('button', { name: 'Salir y descartar' }),
    );
    expect(screen.getByText('Entrenamientos del alumno')).toBeInTheDocument();
    expect(screen.queryByLabelText('Fecha desde')).not.toBeInTheDocument();
  });

  it('pide confirmación antes de abandonar con el atrás del navegador', async () => {
    const { router } = renderizar();
    const user = userEvent.setup();
    await abrirPlanConCambios(user);

    await act(() => router.navigate(-1));
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      /se perderá/i,
    );
    await user.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('05/01/2099');

    await act(() => router.navigate(-1));
    await user.click(
      await screen.findByRole('button', { name: 'Salir y descartar' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Inicio' }),
    ).toBeInTheDocument();
  });

  it('modifica el plan vigente y vuelve a la vista de vigente con el mensaje de éxito', async () => {
    vi.mocked(usePlanVigente).mockReturnValue({
      data: planVigente,
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanVigente>);
    renderizar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Modificar' }));
    expect(
      screen.getByRole('heading', { name: 'Modificar plan' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('15/10/2026');

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(updateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ planId: 9 }),
    );
    expect(
      await screen.findByText('Plan modificado correctamente'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Modificar plan' }),
    ).not.toBeInTheDocument();
  });

  it('vuelve a la vista de vigente al cancelar una modificación', async () => {
    vi.mocked(usePlanVigente).mockReturnValue({
      data: planVigente,
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanVigente>);
    renderizar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Modificar' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Modificar plan' }),
    ).not.toBeInTheDocument();
    expect(updateAsync).not.toHaveBeenCalled();
  });

  it('elimina el plan vigente desde la vista de vigente con confirmación', async () => {
    vi.mocked(usePlanVigente).mockReturnValue({
      data: planVigente,
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanVigente>);
    renderizar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(
      await screen.findByRole('alertdialog', { name: 'Eliminar plan' }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' }),
    );

    expect(deleteAsync).toHaveBeenCalledWith(9);
    expect(
      await screen.findByText('El plan fue eliminado correctamente'),
    ).toBeInTheDocument();
  });

  it('informa el conflicto al eliminar un plan vigente con entrenamientos', async () => {
    deleteAsync.mockRejectedValue(
      new ApiError('Tiene entrenamientos', 409, {
        kind: 'http',
        code: 'PLAN_CON_ENTRENAMIENTOS',
      }),
    );
    vi.mocked(usePlanVigente).mockReturnValue({
      data: planVigente,
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanVigente>);
    renderizar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(
      await screen.findByRole('button', { name: 'Confirmar eliminación' }),
    );

    expect(
      await screen.findByText(
        'No se pudo eliminar. El plan tiene entrenamientos asociados.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('El plan fue eliminado correctamente'),
    ).not.toBeInTheDocument();
  });

  it('actualiza el nombre del alumno al cambiarlo en el constructor', async () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue({
      data: {
        items: [
          alumno,
          {
            id: 3,
            nombre: 'Martín Gómez',
            observaciones: null,
            activo: true,
          },
        ],
        page: 1,
        limit: 100,
        totalPages: 1,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof useAlumnosAsignados>);
    renderizar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));
    expect(
      screen.getByRole('heading', { name: 'Sofía Pérez' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Alumno' }));
    await user.click(
      await screen.findByRole('option', { name: 'Martín Gómez' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Martín Gómez' }),
    ).toBeInTheDocument();
  });

  it('entrega el plan registrado al callback de alta', async () => {
    const { onPlanRegistrado } = renderizar();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));
    fireEvent.change(screen.getByLabelText('Fecha desde'), {
      target: { value: '05/01/2099' },
    });
    await user.click(screen.getByRole('combobox', { name: 'Objetivo' }));
    await user.click(await screen.findByRole('option', { name: 'Fuerza' }));
    await agregarEjercicio(
      user,
      screen.getByRole('group', { name: /Movilidad/ }),
      'sent',
      'Sentadilla',
    );
    await agregarEjercicio(
      user,
      screen.getByRole('group', { name: /Core/ }),
      'plan',
      'Plancha',
    );
    await agregarEjercicio(
      user,
      screen.getByRole('group', { name: /Fuerza · Día 1/ }),
      'peso',
      'Peso muerto',
    );

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(createAsync).toHaveBeenCalledWith(
      expect.objectContaining({ alumnoId: 2 }),
    );
    expect(onPlanRegistrado).toHaveBeenCalledWith(
      expect.objectContaining({ numeroPlan: 7 }),
    );
  });

  it('deja salir sin confirmación cuando el constructor está limpio o guardado', async () => {
    const { onVolver } = renderizar();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));

    await user.click(
      screen.getAllByRole('button', { name: 'Volver a mis alumnos' })[0]!,
    );

    expect(onVolver).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
