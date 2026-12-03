import { CircleUserRound, LogOut } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { cn } from '../../lib/cn';
import { Navbar } from './Navbar';

const headerActionClassName =
  'min-w-11 flex-col gap-1 px-2 py-1.5 text-xs leading-tight [&_svg]:size-5';

export function AppLayout() {
  const { logout } = useAuth();
  const [isNavigationCollapsed, setIsNavigationCollapsed] = useState(false);

  return (
    <div
      className={cn(
        'grid min-h-dvh grid-rows-[auto_1fr_auto] md:grid-rows-[auto_1fr]',
        isNavigationCollapsed
          ? 'md:grid-cols-[4.5rem_minmax(0,1fr)]'
          : 'md:grid-cols-[14rem_minmax(0,1fr)]',
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-3 sm:px-5 md:col-span-2">
        <img
          src={`${import.meta.env.BASE_URL}hercfit-logo.png`}
          alt="HercFit"
          width={2172}
          height={724}
          className="h-auto w-27 shrink-0 sm:w-36"
        />
        <div className="flex flex-wrap items-center gap-1">
          <Button
            asChild
            variant="ghost"
            className={cn(
              headerActionClassName,
              'aria-[current=page]:text-lime-accent',
            )}
          >
            <NavLink to="/mi-cuenta">
              <CircleUserRound aria-hidden="true" />
              <span>Mi cuenta</span>
            </NavLink>
          </Button>
          <Button
            variant="ghost"
            className={headerActionClassName}
            onClick={logout}
          >
            <LogOut aria-hidden="true" />
            <span>Cerrar sesión</span>
          </Button>
        </div>
      </header>
      <main className="row-start-2 min-w-0 px-5 py-7 md:col-start-2 md:px-8">
        <Outlet />
      </main>
      <Navbar
        isCollapsed={isNavigationCollapsed}
        onToggle={() => setIsNavigationCollapsed((isCollapsed) => !isCollapsed)}
      />
    </div>
  );
}
