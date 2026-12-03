import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { useCreatePlan } from '../hooks/useCreatePlan';
import { useEjercicios } from '../hooks/useEjercicios';
import { useObjetivosPlan } from '../hooks/useObjetivosPlan';
import type { CrearPlanRequest, Ejercicio } from '../types';
import { PlanBuilderForm } from './PlanBuilderForm';

vi.mock('../hooks/useObjetivosPlan', () => ({
  useObjetivosPlan: vi.fn<typeof useObjetivosPlan>(),
}));
vi.mock('../hooks/useEjercicios', () => ({
  useEjercicios: vi.fn<typeof useEjercicios>(),
}));
vi.mock('../hooks/useCreatePlan', () => ({
  useCreatePlan: vi.fn<typeof useCreatePlan>(),
}));

const sentadilla: Ejercicio = {
  id: 1,
  nombre: 'Sentadilla',
  categoria: 'Fuerza',
  material: null,
  unidad: 'Repeticiones',
  descripcion: null,
  foto: null,
};
const plancha: Ejercicio = { ...sentadilla, id: 2, nombre: 'Plancha' };
const pesoMuerto: Ejercicio = { ...sentadilla, id: 3, nombre: 'Peso muerto' };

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

let mutateAsync: ReturnType<
  typeof vi.fn<(body: CrearPlanRequest) => Promise<{ numeroPlan: number }>>
>;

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
  vi.mocked(useEjercicios).mockImplementation((params) =>
    consultaEjercicios(params.nombre),
  );
  mutateAsync = vi
    .fn<(body: CrearPlanRequest) => Promise<{ numeroPlan: number }>>()
    .mockResolvedValue({ numeroPlan: 7 });
  vi.mocked(useCreatePlan).mockReturnValue({
    mutateAsync,
    isPending: false,
    reset: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof useCreatePlan>);
});

function renderizar() {
  return render(
    <MemoryRouter>
      <PlanBuilderForm alumno={{ id: 20, nombre: 'Alumno Uno' }} />
    </MemoryRouter>,
  );
}

async function completarFormulario(user: ReturnType<typeof userEvent.setup>) {
  fireEvent.change(screen.getByLabelText('Fecha de inicio'), {
    target: { value: '2026-01-05' },
  });
  await user.click(screen.getByRole('combobox', { name: 'Objetivo' }));
  await user.click(await screen.findByRole('option', { name: 'Fuerza' }));

  const movilidad = screen.getByRole('group', { name: 'Movilidad' });
  await user.type(
    within(movilidad).getByLabelText('Agregar a movilidad'),
    'sent',
  );
  await user.click(within(movilidad).getByRole('button', { name: 'Agregar' }));

  const core = screen.getByRole('group', { name: 'Core' });
  await user.type(within(core).getByLabelText('Agregar a core'), 'plan');
  await user.click(within(core).getByRole('button', { name: 'Agregar' }));

  const dia = screen.getByRole('group', { name: 'Día 1' });
  await user.type(within(dia).getByLabelText('Agregar a día 1'), 'peso');
  await user.click(within(dia).getByRole('button', { name: 'Agregar' }));
}

describe('PlanBuilderForm', () => {
  it('no envía un plan incompleto y señala los campos', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));

    expect(
      await screen.findByText('Elegí la fecha de inicio.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Elegí un objetivo.')).toBeInTheDocument();
    expect(
      screen.getByText('Agregá al menos un ejercicio de movilidad.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Agregá al menos un ejercicio de core.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Cada día necesita al menos un ejercicio de fuerza.'),
    ).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('envía los identificadores y confirma el número de plan', async () => {
    const user = userEvent.setup();
    renderizar();
    await completarFormulario(user);

    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));

    expect(await screen.findByText(/N.º 7/)).toBeInTheDocument();
    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        alumnoId: 20,
        objetivoId: 3,
        fechaDesde: '2026-01-05',
        cantidadSemanas: 4,
        movilidad: [1],
        core: [2],
        dias: [{ fuerza: [3] }],
        prescripcionesSemanales: expect.arrayContaining([
          expect.objectContaining({ series: 3, cantidadObjetivo: 10 }),
        ]),
      }),
    );
  });

  it('marca un ejercicio ya incluido en el mismo día', async () => {
    const user = userEvent.setup();
    renderizar();

    const movilidad = screen.getByRole('group', { name: 'Movilidad' });
    await user.type(
      within(movilidad).getByLabelText('Agregar a movilidad'),
      'sent',
    );
    await user.click(
      within(movilidad).getByRole('button', { name: 'Agregar' }),
    );

    const core = screen.getByRole('group', { name: 'Core' });
    await user.type(within(core).getByLabelText('Agregar a core'), 'sent');

    expect(
      within(core).getByRole('button', { name: 'Ya incluido' }),
    ).toBeDisabled();
  });

  it('ajusta las prescripciones al cambiar la cantidad de semanas', async () => {
    renderizar();

    fireEvent.change(screen.getByLabelText('Cantidad de semanas'), {
      target: { value: '6' },
    });

    expect(await screen.findByText('Semana 6')).toBeInTheDocument();
    expect(screen.queryByText('Semana 7')).not.toBeInTheDocument();
  });

  it('permite empezar el formulario por teclado', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.tab();

    expect(screen.getByLabelText('Fecha de inicio')).toHaveFocus();
  });

  it('informa el conflicto de período sin perder el formulario', async () => {
    mutateAsync.mockRejectedValue(
      new ApiError('El período se solapa', 409, {
        kind: 'http',
        code: 'PLAN_SOLAPADO',
      }),
    );
    const user = userEvent.setup();
    renderizar();
    await completarFormulario(user);

    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));

    expect(
      await screen.findByText(
        'El período del plan se solapa con otro plan vigente del alumno.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha de inicio')).toHaveValue('2026-01-05');
  });
});
