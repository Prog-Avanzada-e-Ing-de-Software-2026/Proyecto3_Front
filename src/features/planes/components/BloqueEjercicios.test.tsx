import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Ejercicio } from '../types';
import { BloqueEjercicios } from './BloqueEjercicios';

function ejercicio(id: number): Ejercicio {
  return {
    id,
    nombre: `Ejercicio ${id}`,
    categoria: '',
    material: null,
    unidad: '',
    descripcion: null,
    foto: null,
  };
}

function renderizar(
  overrides: Partial<Parameters<typeof BloqueEjercicios>[0]> = {},
) {
  return render(
    <BloqueEjercicios
      idPrefix="bloque"
      titulo="Movilidad"
      ejercicios={[ejercicio(1), ejercicio(2), ejercicio(3)]}
      excluidos={[]}
      onAgregar={vi.fn<(ejercicio: Ejercicio) => void>()}
      onQuitar={vi.fn<(indice: number) => void>()}
      onMover={vi.fn<(desde: number, hasta: number) => void>()}
      {...overrides}
    />,
  );
}

describe('BloqueEjercicios', () => {
  it('mueve un ejercicio hacia abajo desde el menú del grip', async () => {
    const onMover = vi.fn<(desde: number, hasta: number) => void>();
    const user = userEvent.setup();
    renderizar({ onMover });

    await user.click(
      screen.getByRole('button', { name: 'Acciones de Ejercicio 1' }),
    );
    await user.click(screen.getByRole('menuitem', { name: 'Mover abajo' }));

    expect(onMover).toHaveBeenCalledWith(0, 1);
  });

  it('deshabilita los extremos del bloque', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(
      screen.getByRole('button', { name: 'Acciones de Ejercicio 1' }),
    );
    expect(
      screen.getByRole('menuitem', { name: 'Mover arriba' }),
    ).toHaveAttribute('aria-disabled', 'true');
    await user.keyboard('{Escape}');

    await user.click(
      screen.getByRole('button', { name: 'Acciones de Ejercicio 3' }),
    );
    expect(
      screen.getByRole('menuitem', { name: 'Mover abajo' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('permite reordenar arrastrando una fila', () => {
    const onMover = vi.fn<(desde: number, hasta: number) => void>();
    renderizar({ onMover });
    const datos = new Map<string, string>();
    const dataTransfer = {
      effectAllowed: '',
      setData: (clave: string, valor: string) => datos.set(clave, valor),
      getData: (clave: string) => datos.get(clave) ?? '',
    };
    const asas = screen.getAllByRole('button', { name: /^Acciones de / });

    fireEvent.dragStart(asas[0], { dataTransfer });
    fireEvent.dragOver(asas[1], { dataTransfer });
    fireEvent.drop(asas[1], { dataTransfer });

    expect(onMover).toHaveBeenCalledWith(0, 1);
  });
});
