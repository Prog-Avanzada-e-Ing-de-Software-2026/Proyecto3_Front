import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './app/guards/RequireAuth';
import { RequirePermission } from './app/guards/RequirePermission';
import { RequireRole } from './app/guards/RequireRole';
import { AppLayout } from './app/layouts/AppLayout';
import { AuthLayout } from './app/layouts/AuthLayout';
import {
  getVisibleDestinations,
  navigationByRole,
} from './app/routes/navigation';
import { useAuth } from './features/auth/hooks/useAuth';
import { LoginPage } from './features/auth/pages/LoginPage';
import { MiCuentaPage } from './features/auth/pages/MiCuentaPage';
import { HomePage } from './features/inicio/pages/HomePage';
import { HistorialPlanesPage } from './features/planes/pages/HistorialPlanesPage';
import { MisAlumnosPage } from './features/planes/pages/MisAlumnosPage';
import { PlanBuilderPage } from './features/planes/pages/PlanBuilderPage';
import { PlanDetallePage } from './features/planes/pages/PlanDetallePage';
import { PlanesPage } from './features/planes/pages/PlanesPage';

const ROL_PROFESOR = 'Profesor' as const;

function HomeRoute() {
  const { user } = useAuth();
  const destinations = getVisibleDestinations(user).filter(
    ({ path }) => path !== '/',
  );

  return <HomePage destinations={destinations} />;
}

function PlaceholderPage({ label }: { label: string }) {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">{label}</h1>
      <p className="text-muted">Esta sección estará disponible próximamente.</p>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      {/* El inicio de sesión usa su propio layout y queda fuera de RequireAuth. */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      {/* RequireAuth comprueba la sesión antes de montar el layout principal. */}
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="/mi-cuenta" element={<MiCuentaPage />} />
          {/* Agrupa las rutas por rol y comprueba el acceso con RequireRole. */}
          {navigationByRole.map(({ role, destinations }) => (
            <Route key={role} element={<RequireRole role={role} />}>
              {destinations.map(({ path, label }) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    path === '/mis-alumnos' ? (
                      <RequirePermission permission="alumno:consultar">
                        <MisAlumnosPage />
                      </RequirePermission>
                    ) : path === '/planes' ? (
                      <RequirePermission permission="plan:consultar">
                        <PlanesPage />
                      </RequirePermission>
                    ) : path === '/historial' ? (
                      <RequirePermission permission="plan:consultar">
                        <HistorialPlanesPage />
                      </RequirePermission>
                    ) : (
                      <PlaceholderPage label={label} />
                    )
                  }
                />
              ))}
            </Route>
          ))}
          <Route element={<RequireRole role={ROL_PROFESOR} />}>
            <Route element={<RequirePermission permission="plan:crear" />}>
              <Route
                path="/planes/nuevo/:alumnoId"
                element={<PlanBuilderPage />}
              />
            </Route>
            <Route element={<RequirePermission permission="plan:consultar" />}>
              <Route
                path="/historial/:alumnoId"
                element={<HistorialPlanesPage />}
              />
            </Route>
          </Route>
          <Route element={<RequirePermission permission="plan:consultar" />}>
            <Route path="/planes/:planId" element={<PlanDetallePage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
