import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../../features/auth/hooks/useAuth';
import type { NombreRol } from '../../features/auth/auth.types';

export function RequireRole({ role }: { role: NombreRol }) {
  const { user } = useAuth();
  return user?.rol === role ? <Outlet /> : <Navigate to="/" replace />;
}
