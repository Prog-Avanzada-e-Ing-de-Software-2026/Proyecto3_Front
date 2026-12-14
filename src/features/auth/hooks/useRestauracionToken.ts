import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

type RestauracionResult = 'success' | 'invalid';

export function useRestauracionToken() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const incomingToken = new URLSearchParams(search).get('token');
  const [{ token, result, linkVersion }, setLink] = useState<{
    token: string | null;
    result: RestauracionResult | null;
    linkVersion: number;
  }>(() => ({
    token: incomingToken,
    result: null,
    linkVersion: 0,
  }));

  if (incomingToken !== null && incomingToken !== token) {
    setLink({
      token: incomingToken,
      result: null,
      linkVersion: linkVersion + 1,
    });
  }

  useEffect(() => {
    const params = new URLSearchParams(search);
    if (!params.has('token')) return;

    params.delete('token');
    // Reemplazar la entrada evita que Atrás vuelva a exponer el token.
    void navigate(
      { pathname, search: params.toString(), hash },
      { replace: true },
    );
  }, [hash, navigate, pathname, search]);

  function finish(outcome: RestauracionResult) {
    // Una respuesta del enlace anterior no debe cerrar el formulario del nuevo.
    setLink((current) =>
      current.linkVersion === linkVersion
        ? { ...current, token: null, result: outcome }
        : current,
    );
  }

  return { token, result, linkVersion, finish };
}
