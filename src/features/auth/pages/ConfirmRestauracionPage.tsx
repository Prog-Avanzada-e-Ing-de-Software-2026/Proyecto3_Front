import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { FieldError } from '../../../components/ui/forms/Field';
import { ConfirmRestauracionForm } from '../components/ConfirmRestauracionForm';
import { requestRestauracionPath } from '../restauracion.routes';

export function ConfirmRestauracionPage() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const incomingToken = new URLSearchParams(search).get('token');
  const [{ token, result, version }, setLink] = useState<{
    token: string | null;
    result: 'success' | 'invalid' | null;
    version: number;
  }>(() => ({
    token: incomingToken,
    result: null,
    version: 0,
  }));

  if (incomingToken !== null && incomingToken !== token) {
    setLink({ token: incomingToken, result: null, version: version + 1 });
  }

  useEffect(() => {
    const params = new URLSearchParams(search);
    if (!params.has('token')) return;

    params.delete('token');
    void navigate(
      { pathname, search: params.toString(), hash },
      { replace: true },
    );
  }, [hash, navigate, pathname, search]);

  function finish(outcome: NonNullable<typeof result>) {
    setLink((current) =>
      current.version === version
        ? { ...current, token: null, result: outcome }
        : current,
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Restaurar contraseña</h1>
      {result === 'success' ? (
        <output className="block">
          La contraseña se restableció correctamente
        </output>
      ) : token ? (
        <ConfirmRestauracionForm
          key={version}
          token={token}
          onFinish={finish}
        />
      ) : (
        <>
          {result === 'invalid' ? (
            <FieldError>El enlace no es válido.</FieldError>
          ) : (
            <p className="text-muted">
              No se encontró un enlace de restauración. Volvé a abrir el del
              correo o solicitá otro.
            </p>
          )}
          <Button asChild className="w-full">
            <Link to={requestRestauracionPath}>Solicitar otro enlace</Link>
          </Button>
        </>
      )}
      <Button asChild variant="ghost" className="w-full">
        <Link to="/login">Volver a iniciar sesión</Link>
      </Button>
    </div>
  );
}
