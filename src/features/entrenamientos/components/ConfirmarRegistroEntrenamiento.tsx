import { Check } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/dialogs/AlertDialog';

interface ConfirmarRegistroEntrenamientoProps {
  onConfirm: () => Promise<boolean>;
  onClose: () => void;
  onReturnFocus: (failed: boolean) => void;
}

export function ConfirmarRegistroEntrenamiento({
  onConfirm,
  onClose,
  onReturnFocus,
}: ConfirmarRegistroEntrenamientoProps) {
  const sending = useRef(false);
  const result = useRef<'cancelled' | 'saved' | 'failed'>('cancelled');
  const [isSaving, setIsSaving] = useState(false);

  async function confirm() {
    if (sending.current) return;
    sending.current = true;
    setIsSaving(true);
    result.current = (await onConfirm()) ? 'saved' : 'failed';
    onClose();
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !sending.current) onClose();
      }}
    >
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (result.current !== 'saved')
            onReturnFocus(result.current === 'failed');
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>¿Registrar entrenamiento?</AlertDialogTitle>
          <AlertDialogDescription>
            Una vez registrado, el entrenamiento no se puede modificar ni
            eliminar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSaving}>
            Seguir editando
          </AlertDialogCancel>
          <Button
            type="button"
            disabled={isSaving}
            onClick={() => void confirm()}
          >
            <Check aria-hidden="true" />
            {isSaving ? 'Registrando…' : 'Registrar entrenamiento'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
