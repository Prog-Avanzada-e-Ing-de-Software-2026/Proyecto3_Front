import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NavLink } from 'react-router';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { cn } from '../../lib/cn';
import { getVisibleDestinations } from '../routes/navigation';

interface NavbarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Navbar({ isCollapsed, onToggle }: NavbarProps) {
  const { user } = useAuth();
  const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = isCollapsed ? 'Expandir menú' : 'Contraer menú';

  return (
    <div className="sticky bottom-0 z-10 row-start-3 min-w-0 border-t border-line bg-surface md:static md:col-start-1 md:row-start-2 md:border-t-0 md:border-r">
      <div className="md:sticky md:top-0 md:px-2 md:py-4">
        <Button
          variant="ghost"
          size="icon"
          aria-label={toggleLabel}
          aria-expanded={!isCollapsed}
          aria-controls="primary-navigation"
          title={toggleLabel}
          className={cn(
            'mb-2 hidden md:flex',
            isCollapsed ? 'mx-auto' : 'ml-1',
          )}
          onClick={onToggle}
        >
          <ToggleIcon aria-hidden="true" />
        </Button>
        <nav
          id="primary-navigation"
          aria-label="Navegación principal"
          className="flex gap-1 overflow-x-auto px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:flex-col md:overflow-visible md:p-0"
        >
          {getVisibleDestinations(user).map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              aria-label={label}
              className={cn(
                'group relative flex min-h-11 min-w-11 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-xs leading-tight font-medium text-muted hover:text-cream aria-[current=page]:bg-lime-accent aria-[current=page]:text-canvas md:flex-none md:flex-row md:gap-2 md:text-left md:text-sm md:leading-normal',
                isCollapsed
                  ? 'md:justify-center md:px-0'
                  : 'md:justify-start md:px-3',
              )}
            >
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              <span className={cn('wrap-anywhere', isCollapsed && 'md:hidden')}>
                {label}
              </span>
              {/* En escritorio, el menú contraído muestra esta etiqueta al señalar o enfocar el enlace. */}
              {isCollapsed && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-full ml-2 hidden w-max max-w-60 rounded-lg border border-line bg-surface px-3 py-2 text-cream shadow-lg md:group-hover:block md:group-focus-visible:block"
                >
                  {label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
