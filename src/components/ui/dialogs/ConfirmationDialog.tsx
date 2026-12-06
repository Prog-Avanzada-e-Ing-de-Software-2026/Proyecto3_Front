import { useRef, useState, type ReactElement } from 'react';
import { Alert, AlertDescription } from '../Alert';
import { Button } from '../Button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './AlertDialog';

interface ConfirmationDialogProps {
  trigger: ReactElement;
  title: string;
  description: string;
  onConfirm: () => void | Promise<void>;
  confirmLabel?: string;
  cancelLabel?: string;
  pendingLabel?: string;
  errorMessage?: string;
  /** Deriva el mensaje mostrado a partir del error de `onConfirm`. */
  getErrorMessage?: (error: unknown) => string;
}

/**
 * Usa AlertDialog por dentro. Elegilo cuando haya que esperar el resultado de
 * onConfirm antes de cerrar, como al dar de baja a un alumno. Si la operación
 * falla, el diálogo queda abierto y permite reintentar.
 *
 * @example
 * <ConfirmationDialog
 *   trigger={<Button variant="outline">Dar de baja</Button>}
 *   title="Dar de baja al alumno"
 *   description="El alumno perderá el acceso a su cuenta."
 *   confirmLabel="Dar de baja"
 *   onConfirm={async () => {
 *     await bajaMutation.mutateAsync(alumno.id);
 *     onBajaExitosa();
 *   }}
 * />
 */
export function ConfirmationDialog({
  trigger,
  title,
  description,
  onConfirm,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  pendingLabel = 'Procesando…',
  errorMessage = 'No se pudo completar la acción.',
  getErrorMessage,
}: ConfirmationDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  // La referencia cambia en el acto y evita ejecutar `onConfirm` dos veces.
  const confirming = useRef(false);

  // `open` le indica a Radix si debe mostrar el diálogo. Radix llama a este
  // handler (`onOpenChange`) con `true` al pulsar el trigger y con `false`
  // al pulsar Cancelar o Escape. `setOpen` aplica el cambio cuando no hay
  // una confirmación en curso.
  function handleOpenChange(nextOpen: boolean) {
    if (confirming.current) return;
    setHasError(false);
    setMensajeError(null);
    setOpen(nextOpen);
  }

  async function handleConfirm() {
    if (confirming.current) return;
    confirming.current = true;
    setIsPending(true);
    setHasError(false);
    setMensajeError(null);

    try {
      await onConfirm();
      setOpen(false);
    } catch (error) {
      setMensajeError(getErrorMessage ? getErrorMessage(error) : null);
      setHasError(true);
    } finally {
      confirming.current = false;
      setIsPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {hasError && (
          <Alert variant="destructive">
            <AlertDescription>{mensajeError ?? errorMessage}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {cancelLabel}
          </AlertDialogCancel>
          {/* AlertDialogAction cerraría antes de conocer el resultado. */}
          <Button
            aria-disabled={isPending}
            className="aria-disabled:cursor-wait aria-disabled:opacity-60"
            onClick={() => void handleConfirm()}
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
