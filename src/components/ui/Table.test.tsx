import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from './Badge';
import { Button } from './Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu';
import { EmptyState } from './EmptyState';
import { Table } from './Table';

describe('Table', () => {
  it('renders text, a badge and a keyboard-operable menu in one row', async () => {
    const onEdit = vi.fn<() => void>();
    render(
      <Table
        caption="Alumnos"
        headers={['Nombre', 'Estado', 'Acciones']}
        rows={[
          {
            id: 1,
            cells: [
              'Ana',
              <Badge key="estado">Activa</Badge>,
              <DropdownMenu key="acciones">
                <DropdownMenuTrigger asChild>
                  <Button aria-label="Acciones de Ana">Acciones</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={onEdit}>Editar</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>,
            ],
          },
        ]}
      />,
    );

    const table = screen.getByRole('table', { name: 'Alumnos' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    const row = within(table).getByRole('row', { name: /Ana Activa/ });
    expect(within(row).getByRole('cell', { name: 'Activa' })).toBeVisible();
    const user = userEvent.setup();
    await user.tab();
    expect(within(row).getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    const edit = await screen.findByRole('menuitem', { name: 'Editar' });
    expect(edit).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('keeps the headers and shows its default or custom empty state', () => {
    const headers = ['Nombre', 'Estado'];
    const { rerender } = render(<Table headers={headers} rows={[]} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(
      screen.getByRole('cell', { name: 'No hay resultados.' }),
    ).toHaveAttribute('colspan', '2');

    rerender(
      <Table
        headers={headers}
        rows={[]}
        empty={<EmptyState title="Sin alumnos" />}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Sin alumnos' })).toBeVisible();
  });
});
