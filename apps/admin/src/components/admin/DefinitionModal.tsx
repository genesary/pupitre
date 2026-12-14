import { toast } from 'sonner';

import { Modal, ModalClose } from '@pupitre/ui/components/modal';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// Read-only « Définition » dialog with « Copier »,
// markup of the Astro admin pages' modal-box.

export function DefinitionModal({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      overlayClassName="z-modal p-12.75 bg-shadow/45"
      contentClassName="w-full flex flex-col rounded-lg overflow-hidden max-w-340 max-h-sheet shadow-(--shadow-lg) border-0 p-0"
      header={(heading) => (
        <div className="modal-head">
          <h3>{heading}</h3>
          <ModalClose className="btn btn-ghost btn-sm"><BrandIcon name="close" /></ModalClose>
        </div>
      )}
    >
      <div className="modal-body">
        <pre className="yaml">{text}</pre>
      </div>
      <div className="modal-foot">
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => void navigator.clipboard.writeText(text).then(() => toast.success('Copié'))}
        >
          Copier
        </button>
        <button className="btn btn-secondary btn-sm" onClick={onClose}>
          Fermer
        </button>
      </div>
    </Modal>
  );
}
