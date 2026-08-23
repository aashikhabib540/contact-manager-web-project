import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div
        className={`flex items-center space-x-2.5 px-3.5 py-2.5 rounded border text-xs shadow-xs max-w-sm ${
          isError
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-zinc-900 border-zinc-800 text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span className="font-medium flex-1">{toast.message}</span>
        <button
          onClick={onClose}
          className={`p-0.5 rounded hover:opacity-80 transition-opacity ${
            isError ? 'text-red-600' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
