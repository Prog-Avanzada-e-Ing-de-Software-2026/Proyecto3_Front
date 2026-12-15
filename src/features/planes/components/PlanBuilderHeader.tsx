import { ArrowLeft, Copy, MessageSquare, Save } from 'lucide-react';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/dialogs/Dialog';
import type { PlanListado } from '../types';
import type { PlanFormValues } from '../schemas/plan.schema';
import { ComentarioField } from './ComentarioField';
import { CopiaOrigenField } from './CopiaOrigenField';

interface PlanBuilderHeaderProps {
  isPending: boolean;
  cargandoCopia: boolean;
  onCancel?: () => void;
  titulo?: string;
  planes?: readonly PlanListado[];
  copiaPlanId?: number;
  copia?: { numeroPlan: number; objetivo: string };
  onCopiaChange?: (id?: number) => void;
  modoEdicion?: boolean;
}

type DialogoAbierto = 'copia' | 'comentario' | null;

export function PlanBuilderHeader({
  isPending,
  cargandoCopia,
  onCancel,
  titulo = 'Nuevo plan',
  planes = [],
  copiaPlanId,
  copia,
  onCopiaChange,
  modoEdicion = false,
}: PlanBuilderHeaderProps) {
  const { control } = useFormContext<PlanFormValues>();
  const comentario = useWatch({ control, name: 'comentario' });
  const [dialogo, setDialogo] = useState<DialogoAbierto>(null);
  const [copiaDialogElement, setCopiaDialogElement] =
    useState<HTMLDialogElement | null>(null);
  const tieneCopia = copiaPlanId !== undefined;
  const tieneComentario = Boolean(comentario?.trim());

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onCancel ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onCancel}
              disabled={isPending}
              aria-label="Volver a mis alumnos"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
          ) : isPending ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="Volver a mis alumnos"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
          ) : (
            <Button asChild variant="ghost" size="icon">
              <Link to="/mis-alumnos" aria-label="Volver a mis alumnos">
                <ArrowLeft aria-hidden="true" />
              </Link>
            </Button>
          )}
          <h1 className="text-2xl font-bold">{titulo}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!modoEdicion && onCopiaChange && (
            <Button
              type="button"
              variant="outline"
              title={
                tieneCopia ? 'Hay un plan de origen seleccionado' : undefined
              }
              onClick={() => setDialogo('copia')}
            >
              <Copy aria-hidden="true" />
              Copiar de
              {tieneCopia && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-lime-accent"
                />
              )}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            title={tieneComentario ? 'Hay un comentario cargado' : undefined}
            onClick={() => setDialogo('comentario')}
          >
            <MessageSquare aria-hidden="true" />
            Comentario
            {tieneComentario && (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-lime-accent"
              />
            )}
          </Button>

          {onCancel ? (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isPending}
            >
              Cancelar
            </Button>
          ) : isPending ? (
            <Button type="button" variant="outline" disabled>
              Cancelar
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/mis-alumnos">Cancelar</Link>
            </Button>
          )}
          <Button type="submit" disabled={isPending || cargandoCopia}>
            <Save aria-hidden="true" />
            {isPending ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </div>

      {dialogo === 'copia' && onCopiaChange && (
        <Dialog
          title="Copiar de"
          onClose={() => setDialogo(null)}
          onDialogElement={setCopiaDialogElement}
        >
          <CopiaOrigenField
            planes={planes}
            copiaPlanId={copiaPlanId}
            copia={copia}
            portalContainer={copiaDialogElement}
            onChange={(id) => {
              onCopiaChange(id);
              setDialogo(null);
            }}
          />
        </Dialog>
      )}
      {dialogo === 'comentario' && (
        <Dialog title="Comentario" onClose={() => setDialogo(null)}>
          <ComentarioField />
        </Dialog>
      )}
    </>
  );
}
