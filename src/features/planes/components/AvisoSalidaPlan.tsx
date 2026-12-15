import { useRef } from 'react';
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

interface AvisoSalidaPlanProps {
  onSeguirEditando: () => void;
  onSalir: () => void;
}

export function AvisoSalidaPlan({
  onSeguirEditando,
  onSalir,
}: AvisoSalidaPlanProps) {
  const origin = useRef<HTMLElement | null>(null);

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        // «Seguir editando» o Escape cancelan la salida pendiente.
        if (!open) onSeguirEditando();
      }}
    >
      <AlertDialogContent
        onOpenAutoFocus={() => {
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
          <AlertDialogTitle>¿Salir sin guardar el plan?</AlertDialogTitle>
          <AlertDialogDescription>
            Se perderá lo que venías armando del plan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Seguir editando</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-400"
            onClick={(event) => {
              event.preventDefault();
              onSalir();
            }}
          >
            Salir y descartar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
