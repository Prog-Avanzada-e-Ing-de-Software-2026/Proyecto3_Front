import { Navigate, Outlet } from 'react-router';
import { LoadingCard } from '../../components/feedback/LoadingCard';
import { useAuth } from '../../features/auth/hooks/useAuth';

export function RequireAuth() {
  const { user, isLoading, error } = useAuth();

  if (isLoading) {
    return (
      <main className="grid min-h-dvh place-items-center p-5">
        <LoadingCard message="Comprobando sesión…">
          <img
            src={`${import.meta.env.BASE_URL}hercfit-logo.png`}
            alt="HercFit"
            width={2172}
            height={724}
            className="h-auto w-36"
          />
        </LoadingCard>
      </main>
    );
  }
  return user && !error ? <Outlet /> : <Navigate to="/login" replace />;
}
