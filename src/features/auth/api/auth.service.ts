import { api, clearSessionAfterRefresh } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import type { LoginCredentials, SesionOtorgada } from '../auth.types';

let pendingCookieCleanup: Promise<void> | undefined;

function expireSessionCookies(): void {
  document.cookie = 'access=; Max-Age=0; Path=/';
  document.cookie = 'refresh=; Max-Age=0; Path=/api/auth';
}

export const authService = {
  /** Pasar la respuesta a `updateSession` de `useAuth` para actualizar la sesión de la app. */
  async login(credentials: LoginCredentials): Promise<SesionOtorgada> {
    // A late refresh must not overwrite or clear a new login's cookies.
    if (pendingCookieCleanup) await pendingCookieCleanup;
    return api.post<SesionOtorgada>('/auth/login', credentials);
  },

  logout(): Promise<void> {
    pendingCookieCleanup ??= clearSessionAfterRefresh(
      expireSessionCookies,
    ).finally(() => {
      pendingCookieCleanup = undefined;
    });
    return pendingCookieCleanup;
  },

  // La señal viene de TanStack Query. api.get ya reenvía { signal } a Axios, que cancela la petición si recibe el aviso.
  async me(signal?: AbortSignal): Promise<SesionOtorgada | null> {
    try {
      return await api.get<SesionOtorgada>('/auth/me', { signal });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
};
