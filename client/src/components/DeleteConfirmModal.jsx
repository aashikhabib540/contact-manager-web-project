import React from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export const DeleteConfirmModal = ({ isOpen, contact, onClose, onConfirm, loading }) => {
  if (!isOpen || !contact) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-zinc-200 rounded-md w-full max-w-sm overflow-hidden shadow-xs">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 bg-zinc-50/50">
          <div className="flex items-center space-x-2 text-zinc-900">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-800">
              Confirm Delete
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-zinc-400 hover:text-zinc-600 p-0.5 rounded transition-colors disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4">
          <p className="text-xs text-zinc-600 leading-relaxed">
            Are you sure you want to delete <span className="font-semibold text-zinc-900">{contact.name}</span>? This action is permanent and cannot be undone.
          </p>
        </div>

        <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-100 flex items-center justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded hover:bg-zinc-100 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(contact._id)}
            disabled={loading}
            className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors flex items-center space-x-1.5 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-3 h-3 animate-spin" />}
            <span>{loading ? 'Deleting...' : 'Delete Contact'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
