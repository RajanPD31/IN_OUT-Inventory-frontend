import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

import Modal from "./Modal";
import { formatDisplayDate, formatQty } from "../utils/format";

export default function ConfirmDeleteDialog({ record, onCancel, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    setDeleting(true);
    const ok = await onConfirm();
    if (!ok) setDeleting(false);
  };

  return (
    <Modal onClose={onCancel} busy={deleting} labelledBy="delete-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
      <div className="flex gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-100">
          <AlertTriangle className="size-6 text-red-600" />
        </span>
        <div>
          <h2 id="delete-title" className="text-lg font-semibold text-slate-900">
            Delete this record?
          </h2>
          <p className="mt-1 text-slate-600">
            <span className="font-medium text-slate-800">{record.description}</span> — {formatQty(record.qty)} ({record.type}) on{" "}
            {formatDisplayDate(record.date)}. This cannot be undone.
          </p>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={deleting}>
          Cancel
        </button>
        <button type="button" className="btn-danger" onClick={confirm} disabled={deleting} autoFocus>
          {deleting ? <Loader2 className="size-5 animate-spin" /> : <Trash2 className="size-5" />}
          Delete
        </button>
      </div>
    </Modal>
  );
}
