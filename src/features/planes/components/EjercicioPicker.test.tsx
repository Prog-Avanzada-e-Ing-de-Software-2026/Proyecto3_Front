import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEjercicios } from '../../ejercicios/hooks/useEjercicios';
import type { Ejercicio } from '../types';
import { EjercicioPicker } from './EjercicioPicker';

vi.mock('../../ejercicios/hooks/useEjercicios', () => ({
  useEjercicios: vi.fn<typeof useEjercicios>(),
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

function consulta(overrides: Record<string, unknown> = {}) {
  return {
    data: { items: [sentadilla], page: 1, limit: 8, totalPages: 1 },
    isLoading: false,
    isError: false,
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof useEjercicios>;
}

function renderizar(
  props: Partial<Parameters<typeof EjercicioPicker>[0]> = {},
) {
  return render(
    <EjercicioPicker
      idPrefix="movilidad"
      etiqueta="Agregar a movilidad"
      excluidos={[]}
      onAgregar={vi.fn<(ejercicio: Ejercicio) => void>()}
      {...props}
    />,
  );
}

beforeEach(() => {
  vi.mocked(useEjercicios).mockReturnValue(consulta());
});

describe('EjercicioPicker', () => {
  it('busca y agrega un ejercicio del resultado', async () => {
    const onAgregar = vi.fn<(ejercicio: Ejercicio) => void>();
    const user = userEvent.setup();

    renderizar({ onAgregar });

    await user.type(screen.getByLabelText('Agregar a movilidad'), 'sent');
    await user.click(screen.getByRole('button', { name: 'Agregar' }));

    expect(onAgregar).toHaveBeenCalledWith(sentadilla);
    expect(vi.mocked(useEjercicios).mock.lastCall?.[0]).toMatchObject({
      nombre: 'sent',
    });
  });

  it('deshabilita un ejercicio ya incluido', () => {
    renderizar({ excluidos: [sentadilla.id] });

    expect(screen.getByRole('button', { name: 'Ya incluido' })).toBeDisabled();
  });

  it('informa cuando no hay resultados', () => {
    vi.mocked(useEjercicios).mockReturnValue(
      consulta({ data: { items: [], page: 1, limit: 8, totalPages: 0 } }),
    );

    renderizar();

    expect(
      screen.getByText('Sin resultados para esa búsqueda.'),
    ).toBeInTheDocument();
  });

  it('muestra el error del catálogo y permite reintentar', async () => {
    const refetch = vi.fn<() => void>();
    vi.mocked(useEjercicios).mockReturnValue(
      consulta({ isError: true, refetch }),
    );
    const user = userEvent.setup();

    renderizar();

    expect(
      screen.getByText('No se pudo buscar en el catálogo de ejercicios.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
