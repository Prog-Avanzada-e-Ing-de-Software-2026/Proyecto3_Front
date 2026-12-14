import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../features/auth/context/AuthContext';
import { AppLayout } from './AppLayout';

function renderLayout(path: string) {
  return render(
    <AuthContext
      value={{
        user: {
          id: 1,
          email: 'alumno@example.test',
          rol: 'Alumno',
          permisos: ['entrenamiento:crear'],
        },
        isLoading: false,
        error: null,
        logout: vi.fn<() => Promise<void>>(),
        updateSession: vi.fn<() => void>(),
      }}
    >
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<AppLayout />} />
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  );
}

describe('collapsible desktop navigation', () => {
  it('toggles the icon button by keyboard while keeping the active destination accessible', async () => {
    renderLayout('/entrenar');
    const toggle = screen.getByRole('button', { name: 'Contraer menú' });
    const navigation = within(screen.getByRole('navigation'));

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    toggle.focus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('button', { name: 'Expandir menú' })).toBe(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(navigation.getByRole('link', { name: 'Entrenar' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.keyboard('{Enter}');
    expect(
      screen.getByRole('button', { name: 'Contraer menú' }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('starts expanded when the layout remounts after being collapsed', async () => {
    const firstVisit = renderLayout('/');
    await userEvent.click(
      screen.getByRole('button', { name: 'Contraer menú' }),
    );
    firstVisit.unmount();

    renderLayout('/');
    expect(
      screen.getByRole('button', { name: 'Contraer menú' }),
    ).toHaveAttribute('aria-expanded', 'true');
  });
});
