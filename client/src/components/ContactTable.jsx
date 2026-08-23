import React from 'react';
import {
  Edit2,
  Trash2,
  Phone,
  Mail,
  User,
  Plus,
  ArrowUpDown,
  Eye,
} from 'lucide-react';

const CATEGORY_STYLES = {
  Personal: 'bg-blue-50 text-blue-700 border-blue-200',
  Work: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Family: 'bg-amber-50 text-amber-700 border-amber-200',
  Friend: 'bg-purple-50 text-purple-700 border-purple-200',
  Other: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export const ContactTable = ({
  contacts,
  searchTerm,
  selectedCategory,
  onSelectContact,
  onEditContact,
  onDeleteContact,
  onAddNew,
  onClearFilters,
  sortOrder,
  onToggleSort,
}) => {
  if (contacts.length === 0) {
    const isFiltered = searchTerm || selectedCategory !== 'All';

    return (
      <div className="bg-white border border-zinc-200 rounded-md p-10 text-center">
        <div className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-400 mx-auto mb-3">
          <User className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-900">
          {isFiltered ? 'No matching contacts found' : 'No contacts yet'}
        </h3>
        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
          {isFiltered
            ? `No contacts match your filter criteria "${selectedCategory !== 'All' ? selectedCategory : ''} ${searchTerm}".`
            : 'Get started by creating your first contact in your private manager.'}
        </p>
        <div className="mt-4 flex items-center justify-center space-x-2">
          {isFiltered ? (
            <button
              onClick={onClearFilters}
              className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded hover:bg-zinc-50 transition-colors"
            >
              Clear Filters
            </button>
          ) : (
            <button
              onClick={onAddNew}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Contact</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-md overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/75 text-zinc-500 font-medium">
              <th className="py-2.5 px-4">
                <button
                  onClick={onToggleSort}
                  className="flex items-center space-x-1 hover:text-zinc-900 transition-colors font-medium"
                >
                  <span>Contact</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-400" />
                </button>
              </th>
              <th className="py-2.5 px-4 hidden sm:table-cell">Category</th>
              <th className="py-2.5 px-4">Phone</th>
              <th className="py-2.5 px-4 hidden md:table-cell">Email</th>
              <th className="py-2.5 px-4 hidden lg:table-cell">Address / Notes</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {contacts.map((contact) => (
              <tr
                key={contact._id}
                onClick={() => onSelectContact(contact)}
                className="hover:bg-zinc-50/80 cursor-pointer transition-colors group"
              >
                {/* Avatar & Name */}
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-3">
                    {contact.avatar ? (
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-8 h-8 rounded-full object-cover border border-zinc-200 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-semibold text-[11px] shrink-0">
                        {contact.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-900 truncate leading-tight group-hover:text-zinc-950">
                        {contact.name}
                      </p>
                      <span className="inline-block sm:hidden mt-0.5 text-[10px] text-zinc-500 font-medium">
                        {contact.category || 'Other'}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 px-4 hidden sm:table-cell">
                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-medium border rounded ${
                      CATEGORY_STYLES[contact.category] || CATEGORY_STYLES.Other
                    }`}
                  >
                    {contact.category || 'Other'}
                  </span>
                </td>

                {/* Phone */}
                <td className="py-3 px-4 text-zinc-700 font-mono text-[11px]">
                  <div className="flex items-center space-x-1.5">
                    <Phone className="w-3 h-3 text-zinc-400 shrink-0 hidden sm:inline" />
                    <span>{contact.phone}</span>
                  </div>
                </td>

                {/* Email */}
                <td className="py-3 px-4 text-zinc-600 hidden md:table-cell">
                  {contact.email ? (
                    <div className="flex items-center space-x-1.5 truncate max-w-xs">
                      <Mail className="w-3 h-3 text-zinc-400 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </div>
                  ) : (
                    <span className="text-zinc-300">—</span>
                  )}
                </td>

                {/* Address / Notes snippet */}
                <td className="py-3 px-4 text-zinc-500 hidden lg:table-cell max-w-xs">
                  <div className="truncate">
                    {contact.address || contact.notes || (
                      <span className="text-zinc-300">—</span>
                    )}
                  </div>
                </td>

                {/* Action buttons */}
                <td
                  className="py-3 px-4 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <button
                      onClick={() => onSelectContact(contact)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors"
                      title="View details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onEditContact(contact)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors"
                      title="Edit contact"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteContact(contact)}
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete contact"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
