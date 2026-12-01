import { useMutation } from '@tanstack/react-query';
import { authService } from '../api/auth.service';
import type { LoginCredentials } from '../auth.types';
import { useAuth } from './useAuth';

export function useLogin() {
  const { updateSession } = useAuth();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: updateSession,
    gcTime: 0,
    retry: false,
  });
}
