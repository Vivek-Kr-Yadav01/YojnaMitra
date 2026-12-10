import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Accessible native modal <dialog> wrapper following modern-web-guidance:
 * - Uses showModal() without redundant role="dialog" or aria-modal.
 * - Resets dialog.returnValue on close.
 * - Progressive light-dismiss fallback when closedBy is not supported.
 */
export function ModalDialog({
  open,
  title,
  onClose,
  children,
  lightDismiss = true
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  lightDismiss?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;

    const handleClose = () => {
      dlg.returnValue = '';
      onClose();
    };
    dlg.addEventListener('close', handleClose);

    // Fallback for browsers without native closedby="any"
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (lightDismiss && pressedOutside && isOutside(e)) {
        dlg.close();
      }
      pressedOutside = false;
    };

    if (lightDismiss && !('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('pointerdown', onPointerDown);
      dlg.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dlg.removeEventListener('close', handleClose);
      dlg.removeEventListener('pointerdown', onPointerDown);
      dlg.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose, lightDismiss]);

  return (
    <dialog
      ref={ref}
      className="yojana-dialog"
      aria-labelledby={titleId}
      {...(lightDismiss ? { closedby: 'any' } : {})}
    >
      <h1 id={titleId} className="font-display" style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>
        {title}
      </h1>
      {children}
    </dialog>
  );
}
