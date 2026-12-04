import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { brandIcon } from '@pupitre/ui/lib/branding';
import { cn } from '@pupitre/ui/lib/utils';

// A modal: an overlay holding a card, on Radix Dialog for focus trapping, Escape and outside
// click. Each node has a data-slot for the theme; the caller's class is merged last.

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  overlayClassName?: string;
  contentClassName?: string;
  titleClassName?: string;
  /** Shown next to the title, e.g. a close button. */
  header?: (title: ReactNode) => ReactNode;
  children: ReactNode;
};

export function Modal({ open, onOpenChange, title, overlayClassName, contentClassName, titleClassName, header, children }: ModalProps) {
  const heading = (
    <Dialog.Title data-slot="modal-title" className={titleClassName}>
      {title}
    </Dialog.Title>
  );
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          data-slot="modal-overlay"
          className={cn('fixed inset-0 z-overlay flex items-center justify-center bg-surface-backdrop', overlayClassName)}
        >
          <Dialog.Content
            data-slot="modal-content"
            className={cn('bg-surface-card border-thin border-line rounded-card p-card shadow-card text-ink', contentClassName)}
            aria-describedby={undefined}
          >
            {header ? header(heading) : heading}
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The « ✕ » button of a modal header. */
export function ModalClose({ className }: { className?: string }) {
  return (
    <Dialog.Close data-slot="modal-close" className={className} aria-label="Fermer">
      {brandIcon('close')}
    </Dialog.Close>
  );
}
