import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/dialogs/AlertDialog';

export function AvisoSalidaEntrenamiento({
  hayBorrador,
  confirmando,
}: {
  hayBorrador: boolean;
  confirmando: boolean;
}) {
  const origin = useRef<HTMLElement | null>(null);
  // React Router llama a esta función al intentar navegar. currentLocation es
  // la página actual y nextLocation es el destino. Si devolvemos true, pausa la navegación.
  // Solo la pausamos si hay datos sin guardar y se quiere ir a otra ruta.
  // Dejamos pasar /login para que funcione la redirección cuando vence la sesión.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hayBorrador &&
      currentLocation.pathname !== nextLocation.pathname &&
      nextLocation.pathname !== '/login',
  );

  useEffect(() => {
    // Si se intenta volver durante la confirmación, dejamos ese diálogo a cargo.
    if (confirmando && blocker.state === 'blocked') blocker.reset();
  }, [blocker, confirmando]);

  if (blocker.state !== 'blocked' || confirmando) return null;

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        // «Seguir editando» o Escape cancelan la navegación pendiente.
        if (!open) blocker.reset();
      }}
    >
      <AlertDialogContent
        onOpenAutoFocus={() => {
          // Guardamos el elemento que tenía el foco antes de abrir el aviso
          // para devolverle el foco cuando el alumno elige seguir editando.
          origin.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          origin.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>¿Salir de Entrenar?</AlertDialogTitle>
          <AlertDialogDescription>
            Se perderá lo que cargaste de este entrenamiento.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Seguir editando</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-400"
            onClick={(event) => {
              // Continuamos hacia el destino que React Router había dejado pendiente.
              event.preventDefault();
              blocker.proceed();
            }}
          >
            Salir y descartar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
