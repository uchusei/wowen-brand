"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type ModalDialogProps = {
  children: ReactNode;
  className: string;
  label: string;
  onClose: () => void;
};

/**
 * Mount to open, unmount to close. The native dialog traps focus, makes the page
 * behind it inert, and returns focus to the control that opened it.
 */
export function ModalDialog({ children, className, label, onClose }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`modal-dialog ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
