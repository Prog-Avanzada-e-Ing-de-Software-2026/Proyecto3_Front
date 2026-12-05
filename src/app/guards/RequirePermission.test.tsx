import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useCan } from '../../features/auth/hooks/useCan';
import { RequirePermission } from './RequirePermission';

vi.mock('../../features/auth/hooks/useAuth', () => ({
  useAuth: vi.fn<typeof useAuth>(),
}));
vi.mock('../../features/auth/hooks/useCan', () => ({
  useCan: vi.fn<typeof useCan>(),
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route element={<RequirePermission permission="plan:crear" />}>
          <Route path="/privado" element={<h1>Zona privada</h1>} />
        </Route>
        <Route path="/" element={<h1>Inicio</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue({
    isLoading: false,
  } as ReturnType<typeof useAuth>);
});

describe('RequirePermission', () => {
  it('muestra la ruta cuando la sesión tiene el permiso', () => {
    vi.mocked(useCan).mockReturnValue(true);

    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Zona privada' }),
    ).toBeInTheDocument();
  });

  it('niega la ruta y ofrece volver cuando falta el permiso', () => {
    vi.mocked(useCan).mockReturnValue(false);

    renderizar();

    expect(
      screen.queryByRole('heading', { name: 'Zona privada' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Acceso no disponible' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Volver a Inicio' }),
    ).toBeInTheDocument();
  });

  it('no muestra la ruta mientras la sesión se está comprobando', () => {
    vi.mocked(useAuth).mockReturnValue({
      isLoading: true,
    } as ReturnType<typeof useAuth>);
    vi.mocked(useCan).mockReturnValue(false);

    renderizar();

    expect(screen.getByText('Comprobando permisos…')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Zona privada' }),
    ).not.toBeInTheDocument();
  });
});
