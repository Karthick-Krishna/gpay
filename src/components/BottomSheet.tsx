import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-[430px]',
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Modal dialog'}
      {...({ closedby: 'any' } as Record<string, string>)}
      onPointerDown={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        pressedOutsideRef.current = isOutside(e, dialog);
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (pressedOutsideRef.current && isOutside(e, dialog)) {
          dialog.close();
        }
        pressedOutsideRef.current = false;
      }}
      className={`w-full ${maxWidthClass} fixed inset-x-0 bottom-0 mx-auto rounded-t-3xl bg-[var(--sp-bg)] text-[var(--sp-text)] shadow-2xl border-t border-[var(--sp-border)] overflow-hidden`}
    >
      <div className="flex flex-col max-h-[85dvh] bg-[var(--sp-bg)] text-[var(--sp-text)]">
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-1 w-10 rounded-full bg-[var(--sp-border)]" />
        </div>
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3 border-b border-[var(--sp-border)]">
            <div>
              {title && (
                <h1 id={titleId} className="text-base font-semibold text-[var(--sp-text)]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-[var(--sp-text-muted)] mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close dialog"
              className="rounded-full p-1.5 text-[var(--sp-text-muted)] hover:bg-[var(--sp-surface-2)] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-5 py-4 pb-safe">{children}</div>
      </div>
    </dialog>
  );
};
