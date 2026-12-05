import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { FieldError } from '../../../components/ui/forms/Field';
import { ConfirmRestauracionForm } from '../components/ConfirmRestauracionForm';
import { useRestauracionToken } from '../hooks/useRestauracionToken';
import { requestRestauracionPath } from '../restauracion.routes';

export function ConfirmRestauracionPage() {
  const { token, result, linkVersion, finish } = useRestauracionToken();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Restaurar contraseña</h1>
      {result === 'success' ? (
        <output className="block">
          La contraseña se restableció correctamente
        </output>
      ) : token ? (
        <ConfirmRestauracionForm
          key={linkVersion}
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
