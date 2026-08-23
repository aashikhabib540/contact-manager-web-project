import React from 'react';
import {
  X,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  User,
  ExternalLink,
} from 'lucide-react';

const CATEGORY_STYLES = {
  Personal: 'bg-blue-50 text-blue-700 border-blue-200',
  Work: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Family: 'bg-amber-50 text-amber-700 border-amber-200',
  Friend: 'bg-purple-50 text-purple-700 border-purple-200',
  Other: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export const ContactDetailModal = ({ isOpen, contact, onClose, onEdit, onDelete }) => {
  if (!isOpen || !contact) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-zinc-200 rounded-md w-full max-w-lg overflow-hidden shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/50">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Contact Details
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onEdit(contact)}
              className="p-1.5 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors"
              title="Edit contact"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(contact)}
              className="p-1.5 text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              title="Delete contact"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <div className="h-4 w-px bg-zinc-200 mx-1" />
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-zinc-600 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contact Hero Info */}
        <div className="p-5 border-b border-zinc-100 flex items-center space-x-4">
          {contact.avatar ? (
            <img
              src={contact.avatar}
              alt={contact.name}
              className="w-14 h-14 rounded-full object-cover border border-zinc-200 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-bold text-sm shrink-0">
              {contact.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-zinc-900 truncate">
              {contact.name}
            </h2>
            <div className="flex items-center space-x-2 mt-1">
              <span
                className={`inline-block px-2 py-0.5 text-[11px] font-medium border rounded ${
                  CATEGORY_STYLES[contact.category] || CATEGORY_STYLES.Other
                }`}
              >
                {contact.category || 'Other'}
              </span>
            </div>
          </div>
        </div>

        {/* Detail List */}
        <div className="p-5 space-y-3.5 text-xs text-zinc-700">
          {/* Phone */}
          <div className="flex items-start justify-between py-1">
            <div className="flex items-center space-x-2.5 text-zinc-500">
              <Phone className="w-3.5 h-3.5 text-zinc-400" />
              <span>Phone</span>
            </div>
            <a
              href={`tel:${contact.phone}`}
              className="font-medium text-zinc-900 hover:underline flex items-center space-x-1"
            >
              <span>{contact.phone}</span>
              <ExternalLink className="w-3 h-3 text-zinc-400" />
            </a>
          </div>

          {/* Email */}
          <div className="flex items-start justify-between py-1 border-t border-zinc-100">
            <div className="flex items-center space-x-2.5 text-zinc-500">
              <Mail className="w-3.5 h-3.5 text-zinc-400" />
              <span>Email</span>
            </div>
            {contact.email ? (
              <a
                href={`mailto:${contact.email}`}
                className="font-medium text-zinc-900 hover:underline flex items-center space-x-1"
              >
                <span>{contact.email}</span>
                <ExternalLink className="w-3 h-3 text-zinc-400" />
              </a>
            ) : (
              <span className="text-zinc-400">Not provided</span>
            )}
          </div>

          {/* Address */}
          <div className="flex items-start justify-between py-1 border-t border-zinc-100">
            <div className="flex items-center space-x-2.5 text-zinc-500">
              <MapPin className="w-3.5 h-3.5 text-zinc-400" />
              <span>Address</span>
            </div>
            <span className="font-medium text-zinc-900 text-right max-w-xs">
              {contact.address || <span className="text-zinc-400 font-normal">Not provided</span>}
            </span>
          </div>

          {/* Notes */}
          <div className="pt-2 border-t border-zinc-100">
            <div className="flex items-center space-x-2.5 text-zinc-500 mb-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" />
              <span>Notes</span>
            </div>
            <div className="bg-zinc-50 rounded border border-zinc-200/80 p-2.5 text-zinc-700 whitespace-pre-wrap text-[11px] leading-relaxed">
              {contact.notes || <span className="text-zinc-400 italic">No notes recorded</span>}
            </div>
          </div>

          {/* Metadata timestamps */}
          <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-zinc-300" />
              <span>Added {formatDate(contact.createdAt)}</span>
            </span>
            {contact.updatedAt && (
              <span>Updated {formatDate(contact.updatedAt)}</span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-zinc-50 border-t border-zinc-200 flex items-center justify-end space-x-2">
          <button
            onClick={() => onEdit(contact)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded hover:bg-zinc-100 transition-colors"
          >
            <Edit2 className="w-3 h-3 text-zinc-500" />
            <span>Edit Contact</span>
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
