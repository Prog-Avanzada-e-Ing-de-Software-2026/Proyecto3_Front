import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { useCreatePlan } from '../hooks/useCreatePlan';
import { useEjercicios } from '../../ejercicios/hooks/useEjercicios';
import { useObjetivosPlan } from '../../objetivos-plan/hooks/useObjetivosPlan';
import { usePlanById } from '../hooks/usePlanById';
import type { CrearPlanRequest, Ejercicio } from '../types';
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
vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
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
  vi.mocked(usePlanById).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanById>);
});

function renderizar(copiaPlanId?: number) {
  return render(
    <MemoryRouter>
      <PlanBuilderForm
        alumno={{ id: 20, nombre: 'Alumno Uno' }}
        copiaPlanId={copiaPlanId}
      />
    </MemoryRouter>,
  );
}

async function completarFormulario(user: ReturnType<typeof userEvent.setup>) {
  fireEvent.change(screen.getByLabelText('Fecha desde'), {
    target: { value: '2026-01-05' },
  });
  await user.click(screen.getByRole('combobox', { name: 'Objetivo' }));
  await user.click(await screen.findByRole('option', { name: 'Fuerza' }));

  const movilidad = screen.getByRole('group', { name: /Movilidad/ });
  await user.click(
    within(movilidad).getByRole('button', { name: '+ Ejercicio' }),
  );
  await user.type(within(movilidad).getByLabelText('Buscar ejercicio'), 'sent');
  await user.click(within(movilidad).getByRole('button', { name: 'Agregar' }));

  const core = screen.getByRole('group', { name: /Core/ });
  await user.click(within(core).getByRole('button', { name: '+ Ejercicio' }));
  await user.type(within(core).getByLabelText('Buscar ejercicio'), 'plan');
  await user.click(within(core).getByRole('button', { name: 'Agregar' }));

  const dia = screen.getByRole('group', { name: /Fuerza · Día 1/ });
  await user.click(within(dia).getByRole('button', { name: '+ Ejercicio' }));
  await user.type(within(dia).getByLabelText('Buscar ejercicio'), 'peso');
  await user.click(within(dia).getByRole('button', { name: 'Agregar' }));
}

describe('PlanBuilderForm', () => {
  it('no envía un plan incompleto y señala los campos', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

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

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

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
          expect.objectContaining({
            series: 3,
            cantidadObjetivo: 10,
            rir: 2,
            segundosDeDescanso: 90,
          }),
        ]),
      }),
    );
    const body = mutateAsync.mock.calls[0]?.[0] as CrearPlanRequest;
    expect(body).not.toHaveProperty('comentario');
  });

  it('envía el comentario recortado cuando se completa', async () => {
    const user = userEvent.setup();
    renderizar();
    await completarFormulario(user);

    fireEvent.change(screen.getByLabelText('Comentario (opcional)'), {
      target: { value: '  foco en técnica  ' },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ comentario: 'foco en técnica' }),
    );
  });

  it('permite cambiar el alumno destinatario sin perder la estructura', async () => {
    const alumnos = [
      { id: 20, nombre: 'Alumno Uno' },
      { id: 21, nombre: 'Alumno Dos' },
    ];
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PlanBuilderForm alumno={alumnos[0]} alumnos={alumnos} />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('combobox', { name: 'Alumno' }));
    await user.click(await screen.findByRole('option', { name: 'Alumno Dos' }));
    await completarFormulario(user);
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ alumnoId: 21, movilidad: [1], core: [2] }),
    );
  });

  it('marca un ejercicio ya incluido en el mismo día', async () => {
    const user = userEvent.setup();
    renderizar();

    const movilidad = screen.getByRole('group', { name: /Movilidad/ });
    await user.click(
      within(movilidad).getByRole('button', { name: '+ Ejercicio' }),
    );
    await user.type(
      within(movilidad).getByLabelText('Buscar ejercicio'),
      'sent',
    );
    await user.click(
      within(movilidad).getByRole('button', { name: 'Agregar' }),
    );

    const core = screen.getByRole('group', { name: /Core/ });
    await user.click(within(core).getByRole('button', { name: '+ Ejercicio' }));
    await user.type(within(core).getByLabelText('Buscar ejercicio'), 'sent');

    expect(
      within(core).getByRole('button', { name: 'Ya incluido' }),
    ).toBeDisabled();
  });

  it('ajusta las prescripciones al cambiar la duración', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.selectOptions(screen.getByLabelText('Duración'), '6');

    expect(await screen.findByText('Sem 6')).toBeInTheDocument();
  });

  it('permite recorrer el encabezado del formulario por teclado', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.tab();
    expect(
      screen.getByRole('link', { name: 'Volver a mis alumnos' }),
    ).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveFocus();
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

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(
      await screen.findByText(
        'El período del plan se solapa con otro plan vigente del alumno.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha desde')).toHaveValue('2026-01-05');
  });

  it('distingue un alumno dado de baja de un período solapado', async () => {
    mutateAsync.mockRejectedValue(
      new ApiError('El alumno está dado de baja', 409, {
        kind: 'http',
        code: 'ALUMNO_NO_ACTIVO',
      }),
    );
    const user = userEvent.setup();
    renderizar();
    await completarFormulario(user);

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(
      await screen.findByText(
        'El alumno está dado de baja; no se le puede asignar un plan.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        'El período del plan se solapa con otro plan vigente del alumno.',
      ),
    ).not.toBeInTheDocument();
  });
});
