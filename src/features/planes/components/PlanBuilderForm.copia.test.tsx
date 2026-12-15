import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { useCreatePlan } from '../hooks/useCreatePlan';
import { useUpdatePlan } from '../hooks/useUpdatePlan';
import { useEjercicios } from '../../ejercicios/hooks/useEjercicios';
import { useObjetivosPlan } from '../../objetivos-plan/hooks/useObjetivosPlan';
import { usePlanById } from '../hooks/usePlanById';
import type { CrearPlanRequest, PlanDetalle, PlanListado } from '../types';
import { PlanBuilderForm } from './PlanBuilderForm';

vi.mock('../../objetivos-plan/hooks/useObjetivosPlan', () => ({
  useObjetivosPlan: vi.fn<typeof useObjetivosPlan>(),
}));
vi.mock('../../ejercicios/hooks/useEjercicios', () => ({
  useEjercicios: vi.fn<typeof useEjercicios>(),
}));
vi.mock('../hooks/useCreatePlan', () => ({
  useCreatePlan: vi.fn<typeof useCreatePlan>(),
}));
vi.mock('../hooks/useUpdatePlan', () => ({
  useUpdatePlan: vi.fn<typeof useUpdatePlan>(),
}));
vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));

const detalleCopia: PlanDetalle = {
  id: 9,
  numeroPlan: 3,
  fechaDesde: '2026-10-15',
  fechaHasta: '2026-11-12',
  fechaRegistro: '2026-10-15T10:00:00.000Z',
  comentario: 'Plan base',
  alumno: { id: 20, nombre: 'Alumno Uno' },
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
        { ejercicioId: 4, nombre: 'Fondos en paralelas', orden: 2, foto: null },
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

const detalleCopia6Semanas: PlanDetalle = {
  ...detalleCopia,
  prescripcionesSemanales: [1, 2, 3, 4, 5, 6].map((nroSemana) => ({
    nroSemana,
    series: nroSemana === 5 ? 5 : 4,
    cantidadObjetivo: nroSemana === 5 ? 6 : 8,
    rir: nroSemana === 5 ? 1 : 2,
    segundosDeDescanso: nroSemana === 5 ? 120 : 90,
  })),
};

let mutateAsync: ReturnType<
  typeof vi.fn<(body: CrearPlanRequest) => Promise<{ numeroPlan: number }>>
>;

mockNativeDialog();

beforeEach(() => {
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
  vi.mocked(useEjercicios).mockReturnValue({
    data: { items: [], page: 1, limit: 8, totalPages: 0 },
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useEjercicios>);
  mutateAsync = vi
    .fn<(body: CrearPlanRequest) => Promise<{ numeroPlan: number }>>()
    .mockResolvedValue({ numeroPlan: 7 });
  vi.mocked(useCreatePlan).mockReturnValue({
    mutateAsync,
    isPending: false,
    reset: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useCreatePlan>);
  vi.mocked(useUpdatePlan).mockReturnValue({
    mutateAsync: vi.fn<() => Promise<unknown>>(),
    isPending: false,
    reset: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useUpdatePlan>);
  vi.mocked(usePlanById).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanById>);
});

function renderizar(copiaPlanId: number) {
  return render(
    <MemoryRouter>
      <PlanBuilderForm
        alumno={{ id: 20, nombre: 'Alumno Uno' }}
        copiaPlanId={copiaPlanId}
      />
    </MemoryRouter>,
  );
}

function renderizarConOrigenes(
  copiaPlanId: number,
  planes: readonly PlanListado[],
) {
  return render(
    <MemoryRouter>
      <PlanBuilderForm
        alumno={{ id: 20, nombre: 'Alumno Uno' }}
        planes={planes}
        copiaPlanId={copiaPlanId}
      />
    </MemoryRouter>,
  );
}

const origenListado: PlanListado = {
  id: 9,
  numeroPlan: 3,
  objetivo: { id: 3, nombre: 'Fuerza' },
  alumno: { id: 20, nombre: 'Alumno Uno' },
  profesor: { id: 10, nombre: 'Profesor' },
  fechaDesde: '2026-10-15',
  fechaHasta: '2026-11-12',
  cantidadSemanas: 4,
  cantidadDias: 1,
  situacion: 'vigente',
};

describe('PlanBuilderForm con copia', () => {
  it('precarga la estructura del plan de origen y no envía el origen', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: detalleCopia,
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const user = userEvent.setup();
    renderizar(9);

    expect(await screen.findByText('Movilidad de cadera')).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'Copiar de' }));
    expect(screen.getAllByText(/Plan #3 · Fuerza/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));

    await user.click(screen.getByRole('button', { name: 'Comentario' }));
    expect(screen.getByLabelText('Comentario (opcional)')).toHaveValue(
      'Plan base',
    );
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));

    expect(screen.getByText('S1')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Fecha desde'), {
      target: { value: '01/01/2027' },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    const body = mutateAsync.mock.calls[0]?.[0] as CrearPlanRequest;
    expect(body).toMatchObject({
      movilidad: [1],
      core: [2],
      dias: [{ fuerza: [3, 4] }],
      comentario: 'Plan base',
      cantidadSemanas: 4,
    });
    expect(body).not.toHaveProperty('copiaPlanId');
  });

  it('conserva el alumno elegido al copiar un plan de otro alumno', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: {
        ...detalleCopia,
        alumno: { id: 99, nombre: 'Alumno del origen' },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlanBuilderForm
          alumno={{ id: 20, nombre: 'Alumno Uno' }}
          alumnos={[
            { id: 20, nombre: 'Alumno Uno' },
            { id: 21, nombre: 'Alumno Dos' },
          ]}
          planes={[origenListado]}
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('combobox', { name: 'Alumno' }));
    await user.click(await screen.findByRole('option', { name: 'Alumno Dos' }));
    await user.click(screen.getByRole('button', { name: 'Copiar de' }));
    const dialogoCopia = screen.getByRole('dialog', { name: 'Copiar de' });
    await user.click(
      within(dialogoCopia).getByRole('combobox', { name: 'Copiar de' }),
    );
    await user.click(
      await within(dialogoCopia).findByRole('option', { name: /Plan #3/ }),
    );

    expect(await screen.findByText('Movilidad de cadera')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Alumno' })).toHaveTextContent(
      'Alumno Dos',
    );
    fireEvent.change(screen.getByLabelText('Fecha desde'), {
      target: { value: '01/01/2027' },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ alumnoId: 21 }),
    );
  });

  it('conserva las prescripciones de un origen de 6 semanas', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: detalleCopia6Semanas,
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const user = userEvent.setup();
    renderizar(9);

    expect(await screen.findByText('S6')).toBeInTheDocument();
    expect(screen.getByLabelText('Series de la semana 5')).toHaveValue(5);
    expect(
      screen.getByLabelText('Cantidad objetivo de la semana 5'),
    ).toHaveValue(6);
    expect(screen.getByLabelText('RIR de la semana 5')).toHaveValue(1);

    fireEvent.change(screen.getByLabelText('Fecha desde'), {
      target: { value: '01/01/2027' },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        cantidadSemanas: 6,
        prescripcionesSemanales: expect.arrayContaining([
          expect.objectContaining({
            series: 5,
            cantidadObjetivo: 6,
            rir: 1,
            segundosDeDescanso: 120,
          }),
        ]),
      }),
    );
  });

  it('envía el orden elegido al mover un ejercicio del día', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: detalleCopia,
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const user = userEvent.setup();
    renderizar(9);

    expect(await screen.findByText('Press de banca')).toBeInTheDocument();
    const dia = screen.getByRole('group', { name: /Fuerza · Día 1/ });
    const filas = within(dia).getAllByRole('listitem');
    const datos = new Map<string, string>();
    const dataTransfer = {
      effectAllowed: '',
      setData: (clave: string, valor: string) => datos.set(clave, valor),
      getData: (clave: string) => datos.get(clave) ?? '',
    };
    fireEvent.dragStart(filas[0], { dataTransfer });
    fireEvent.dragOver(filas[1], { dataTransfer });
    fireEvent.drop(filas[1], { dataTransfer });
    fireEvent.change(screen.getByLabelText('Fecha desde'), {
      target: { value: '01/01/2027' },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ dias: [{ fuerza: [4, 3] }] }),
    );
  });

  it('permite empezar desde cero si el origen no se puede cargar', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const user = userEvent.setup();
    renderizar(9);

    expect(
      await screen.findByText('No se pudo cargar el plan de origen'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Empezar desde cero' }),
    );

    expect(
      screen.queryByText('No se pudo cargar el plan de origen'),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copiar de' }));
    expect(
      screen.getByRole('combobox', { name: 'Copiar de' }),
    ).toBeInTheDocument();
  });

  it('pide confirmación al salir con un plan copiado sin guardar', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: detalleCopia,
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const onCancel = vi.fn<() => void>();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlanBuilderForm
          alumno={{ id: 20, nombre: 'Alumno Uno' }}
          copiaPlanId={9}
          onCancel={onCancel}
        />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Movilidad de cadera')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      /se perderá/i,
    );
    expect(onCancel).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Salir y descartar' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('no pide confirmación al salir después de empezar desde cero', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    const onCancel = vi.fn<() => void>();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlanBuilderForm
          alumno={{ id: 20, nombre: 'Alumno Uno' }}
          copiaPlanId={9}
          onCancel={onCancel}
        />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole('button', { name: 'Empezar desde cero' }),
    );

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('permite volver a copiar después de pasar por «desde cero»', async () => {
    vi.mocked(usePlanById).mockReturnValue({
      data: detalleCopia,
      isLoading: false,
      isError: false,
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanById>);
    renderizarConOrigenes(9, [origenListado]);

    const user = userEvent.setup();
    expect(await screen.findByText('Movilidad de cadera')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copiar de' }));
    const dialogoCopia = screen.getByRole('dialog', { name: 'Copiar de' });
    await user.click(
      within(dialogoCopia).getByRole('combobox', { name: 'Copiar de' }),
    );
    await user.click(
      await within(dialogoCopia).findByRole('option', {
        name: '— desde cero —',
      }),
    );
    expect(screen.queryByText('Movilidad de cadera')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copiar de' }));
    const dialogoCopiaNuevo = screen.getByRole('dialog', {
      name: 'Copiar de',
    });
    await user.click(
      within(dialogoCopiaNuevo).getByRole('combobox', { name: 'Copiar de' }),
    );
    await user.click(
      await within(dialogoCopiaNuevo).findByRole('option', { name: /Plan #3/ }),
    );
    expect(await screen.findByText('Movilidad de cadera')).toBeInTheDocument();
  });
});
