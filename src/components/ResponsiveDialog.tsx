'use client';

import React, { useLayoutEffect, useRef, type ReactNode } from 'react';

export function ResponsiveDialog({ labelledBy, onClose, className, children, preview = false }: {
  preview?: boolean;
  labelledBy: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || preview) return;
    dialog.showModal();
    return () => dialog.close();
  }, [preview]);

  // Native modal dialogs would cover the tour and take over its focus trap.
  if (preview) return (
    <div inert className="fixed inset-0 z-50 flex items-end justify-center bg-night-bg/80 md:items-center">
      <div className={`max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-night-border bg-night-surface md:rounded-2xl ${className}`}>
        {children}
      </div>
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className={`fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-3xl border border-night-border bg-night-surface text-cream-primary shadow-2xl backdrop:bg-night-bg/85 md:inset-0 md:m-auto md:rounded-2xl ${className}`}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
