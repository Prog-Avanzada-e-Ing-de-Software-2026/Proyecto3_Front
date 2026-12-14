import { X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { Button } from '../Button';

interface DialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /**
   * Permite conocer el elemento `<dialog>` montado para portar controles
   * Radix dentro del top layer nativo y que queden por encima del modal.
   */
  onDialogElement?: (element: HTMLDialogElement | null) => void;
}

/** Montar solo al abrir. El diálogo nativo mantiene el foco dentro de la superficie modal. */
export function Dialog({
  title,
  children,
  onClose,
  onDialogElement,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const setDialogRef = useCallback(
    (element: HTMLDialogElement | null) => {
      dialogRef.current = element;
      onDialogElement?.(element);
    },
    [onDialogElement],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      // La pantalla controla el montaje. Devolvemos el foco al disparador si sigue disponible.
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus();
    };
  }, []);

  return (
    <dialog
      ref={setDialogRef}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-4 text-cream shadow-xl backdrop:bg-black/65 sm:p-6"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <Button variant="outline" onClick={onClose}>
          <X aria-hidden="true" />
          Cerrar
        </Button>
      </header>
      {children}
    </dialog>
  );
}
