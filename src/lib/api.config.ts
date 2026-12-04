// Si VITE_API_URL no está definida o está vacía, se utiliza el proxy /api. Un valor no vacío se usa tal cual.
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const REQUEST_TIMEOUT_MS = 10_000;

const passwordResetUrls = [
  '/auth/password-reset/request',
  '/auth/password-reset/confirm',
] as const;

export const refreshSkipUrls: readonly string[] = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  ...passwordResetUrls,
];

export const errorLoggingSkipUrls: readonly string[] = [...passwordResetUrls];
