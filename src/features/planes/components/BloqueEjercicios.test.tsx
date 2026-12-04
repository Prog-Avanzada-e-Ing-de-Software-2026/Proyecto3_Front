import { fireEvent, render, screen, within } from '@testing-library/react';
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
  it('quita un ejercicio desde el botón de papelera', async () => {
    const onQuitar = vi.fn<(indice: number) => void>();
    const user = userEvent.setup();
    renderizar({ onQuitar });

    await user.click(
      screen.getByRole('button', { name: 'Quitar Ejercicio 1' }),
    );

    expect(onQuitar).toHaveBeenCalledWith(0);
  });

  it('no muestra un menú de acciones', () => {
    renderizar();

    expect(
      screen.queryByRole('button', { name: /^Acciones de / }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Mover arriba' }),
    ).not.toBeInTheDocument();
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
    const filas = screen.getAllByRole('listitem');

    fireEvent.dragStart(filas[0], { dataTransfer });
    fireEvent.dragOver(filas[1], { dataTransfer });
    fireEvent.drop(filas[1], { dataTransfer });

    expect(onMover).toHaveBeenCalledWith(0, 1);
  });

  it('ignora un drop que viene de otro bloque', () => {
    const onMoverA = vi.fn<(desde: number, hasta: number) => void>();
    const onMoverB = vi.fn<(desde: number, hasta: number) => void>();
    render(
      <>
        <BloqueEjercicios
          idPrefix="movilidad"
          titulo="Movilidad"
          ejercicios={[ejercicio(1)]}
          excluidos={[]}
          onAgregar={vi.fn<(ejercicio: Ejercicio) => void>()}
          onQuitar={vi.fn<(indice: number) => void>()}
          onMover={onMoverA}
        />
        <BloqueEjercicios
          idPrefix="core"
          titulo="Core"
          ejercicios={[ejercicio(2)]}
          excluidos={[]}
          onAgregar={vi.fn<(ejercicio: Ejercicio) => void>()}
          onQuitar={vi.fn<(indice: number) => void>()}
          onMover={onMoverB}
        />
      </>,
    );
    const datos = new Map<string, string>();
    const dataTransfer = {
      effectAllowed: '',
      setData: (clave: string, valor: string) => datos.set(clave, valor),
      getData: (clave: string) => datos.get(clave) ?? '',
    };
    const origen = within(
      screen.getByRole('group', { name: 'Movilidad' }),
    ).getAllByRole('listitem');
    const destino = within(
      screen.getByRole('group', { name: 'Core' }),
    ).getAllByRole('listitem');

    fireEvent.dragStart(origen[0], { dataTransfer });
    fireEvent.drop(destino[0], { dataTransfer });

    expect(onMoverA).not.toHaveBeenCalled();
    expect(onMoverB).not.toHaveBeenCalled();
  });
});
