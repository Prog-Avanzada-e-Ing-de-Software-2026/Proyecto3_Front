import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';

// InternalAxiosRequestConfig es el tipo que usa Axios para la configuración de un request
// (url, método, headers, body...). Axios no tiene un campo para "ya reintenté este request",
// así que agregamos `sessionRetryAttempted`.
// Sirve para reintentar cada request UNA sola vez: sin esa marca, si el reintento también
// devolviera 401 se pediría otro refresh y otro reintento, en bucle infinito.
type RetriableConfig = InternalAxiosRequestConfig & {
  sessionRetryAttempted?: boolean;
  sessionGeneration?: number;
};

interface RefreshOptions {
  refreshUrl: string;
  skipUrls: readonly string[]; // URLs cuyo 401 NO debe disparar un refresh (login, el propio refresh, logout).
  onRefreshFailed: () => void;
}

export function setupRefreshInterceptor(
  instance: AxiosInstance,
  { refreshUrl, skipUrls, onRefreshFailed }: RefreshOptions,
) {
  // Guarda el refresh que está "en vuelo". Es null cuando no hay ninguno en curso.
  let refreshing: {
    controller: AbortController;
    promise: Promise<void>;
  } | null = null;
  let sessionGeneration = 0;
  let isClosingSession = false;

  instance.interceptors.request.use(
    (config: RetriableConfig) => {
      config.sessionGeneration = isClosingSession
        ? undefined
        : sessionGeneration;
      return config;
    },
    undefined,
    { synchronous: true },
  );

  // Por qué se comparte: si el token vence y la pantalla dispara 3 requests a la vez, los 3
  // reciben 401. Sin esto se harían 3 refresh en paralelo; y si el back rota los refresh
  // tokens (cada uno sirve una sola vez), el 2do y el 3ro fallarían y echarían al usuario.
  const refresh = (generation: number): Promise<void> => {
    // El primer 401 crea la promesa; los demás encuentran que ya existe y esperan a la misma.
    if (refreshing) return refreshing.promise;

    const controller = new AbortController();
    const promise = instance
      .post(refreshUrl, undefined, { signal: controller.signal })
      .then(
        () => undefined, // refresh OK: no hace falta devolver nada, la cookie ya quedó guardada
        (error: unknown) => {
          if (generation === sessionGeneration) onRefreshFailed();
          throw error; // y se relanza para que los que esperan sepan que falló
        },
      )
      .finally(() => {
        refreshing = null; // libera el "candado": el próximo vencimiento hará un refresh nuevo
      });
    refreshing = { controller, promise };
    return promise;
  };

  // `use(undefined, fn)`: no tocamos las respuestas exitosas; `fn` se ejecuta sólo con errores.
  instance.interceptors.response.use(undefined, async (error: AxiosError) => {
    // `error.config` es el request que falló; lo necesitamos para poder repetirlo.
    const original = error.config as RetriableConfig | undefined;

    // Sólo nos interesa el 401. Cualquier otro error pasa de largo.
    if (error.response?.status !== 401 || !original)
      return Promise.reject(error);

    // La generación descarta solicitudes previas al cierre o enviadas durante el cierre.
    // Tampoco se refrescan solicitudes ya reintentadas ni URLs excluidas.
    if (
      original.sessionGeneration !== sessionGeneration ||
      original.sessionRetryAttempted ||
      skipUrls.includes(original.url ?? '')
    ) {
      return Promise.reject(error);
    }

    original.sessionRetryAttempted = true;

    try {
      await refresh(sessionGeneration);
    } catch {
      return Promise.reject(error); // no se pudo renovar: se devuelve el 401 original
    }

    if (original.sessionGeneration !== sessionGeneration) throw error;
    return instance(original); // repite el request original con la sesión renovada
  });

  return async function clearSessionForLogout(expireCookies: () => void) {
    isClosingSession = true;
    sessionGeneration += 1;
    try {
      expireCookies();
      const pending = refreshing;
      if (!pending) return;

      // Settle local cancellation before clearing any cookie already accepted by the browser.
      pending.controller.abort();
      await pending.promise.catch(() => undefined);
      expireCookies();
    } finally {
      isClosingSession = false;
    }
  };
}
