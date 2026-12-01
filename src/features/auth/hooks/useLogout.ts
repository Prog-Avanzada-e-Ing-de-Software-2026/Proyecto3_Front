import { useState } from 'react';
import { authService } from '../api/auth.service';
import { useAuth } from './useAuth';

export function useLogout() {
  const { updateSession } = useAuth();
  const [isClosingSession, setIsClosingSession] = useState(false);

  async function logout() {
    setIsClosingSession(true);
    const cookieCleanup = authService.logout();
    updateSession(null);
    await cookieCleanup;
  }

  return { logout, isClosingSession };
}
