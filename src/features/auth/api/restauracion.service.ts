import { api } from '../../../lib/api';

interface SolicitudRestauracion {
  email: string;
}

export interface ConfirmacionRestauracion {
  token: string;
  newPassword: string;
}

export function requestRestauracion({ email }: SolicitudRestauracion) {
  return api.post<{ message: string }>('/auth/password-reset/request', {
    email,
  });
}

export async function confirmRestauracion({
  token,
  newPassword,
}: ConfirmacionRestauracion): Promise<void> {
  await api.post<void>('/auth/password-reset/confirm', { token, newPassword });
}
