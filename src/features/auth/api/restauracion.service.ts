import { api } from '../../../lib/api';

import type {
  ConfirmacionRestauracion,
  SolicitudRestauracion,
} from '../auth.types';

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
