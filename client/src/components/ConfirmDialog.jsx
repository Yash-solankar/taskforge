import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ title, message, confirmText = 'Delete', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    await onConfirm();
  };

  return (
    <Modal title={title} onClose={onCancel} size="max-w-md">
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <p className="text-sm text-slate-600">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onCancel} disabled={busy} className="btn-secondary">Cancel</button>
        <button onClick={go} disabled={busy} className="btn-danger">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}