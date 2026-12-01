import { NavLink, Outlet } from 'react-router';
import { Button } from '../../components/ui/Button';
import { useLogout } from '../../features/auth/hooks/useLogout';
import { Navbar } from './Navbar';

export function AppLayout() {
  const { logout, isClosingSession } = useLogout();

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] md:grid-cols-[14rem_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-3 md:col-start-2">
        <span className="text-lg font-bold tracking-tight">HercFit</span>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink
            to="/mi-cuenta"
            className="rounded-xl px-3 py-2 text-sm font-medium text-muted hover:text-cream aria-[current=page]:text-lime-accent"
          >
            Mi cuenta
          </NavLink>
          <Button variant="ghost" onClick={logout} disabled={isClosingSession}>
            {isClosingSession ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </Button>
        </div>
      </header>
      <main className="min-w-0 px-5 py-7 md:col-start-2 md:px-8">
        <Outlet />
      </main>
      <Navbar />
    </div>
  );
}
