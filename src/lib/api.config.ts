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
