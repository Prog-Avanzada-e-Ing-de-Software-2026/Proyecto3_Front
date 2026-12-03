import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useCan } from '../../features/auth/hooks/useCan';
import type { Permission } from '../../permissions/permissions';

interface RequirePermissionProps {
  permission: Permission;
  children?: ReactNode;
}

/**
 * Protege una ruta según un permiso de la sesión. Es visibilidad de interfaz:
 * el backend sigue autorizando cada operación. Sin `children` renderiza el
 * `Outlet` de una ruta contenedora.
 */
export function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {
  const { isLoading } = useAuth();
  const allowed = useCan(permission);

  if (isLoading) {
    return <output className="block p-6">Comprobando permisos…</output>;
  }

  if (!allowed) {
    return (
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-6">
        <h1 className="text-xl font-bold">Acceso no disponible</h1>
        <p className="text-muted">
          Tu sesión no tiene el permiso necesario para esta sección.
        </p>
        <Link className="text-lime-accent underline" to="/">
          Volver a Inicio
        </Link>
      </div>
    );
  }

  return children ? <>{children}</> : <Outlet />;
}
