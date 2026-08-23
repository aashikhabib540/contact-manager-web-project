import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Plus,
  Filter,
  Loader2,
  AlertCircle,
  X,
  Users,
} from 'lucide-react';
import { ContactTable } from '../components/ContactTable';
import { ContactFormModal } from '../components/ContactFormModal';
import { ContactDetailModal } from '../components/ContactDetailModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { Toast } from '../components/Toast';

const CATEGORIES = ['All', 'Personal', 'Work', 'Family', 'Friend', 'Other'];

export const Dashboard = () => {
  const { user } = useAuth();

  // Contacts state
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortAsc, setSortAsc] = useState(true);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [activeContact, setActiveContact] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch contacts from backend
  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await fetch('/api/contacts', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Failed to retrieve contacts from server');
      }

      const data = await res.json();
      setContacts(data.contacts || []);
    } catch (err) {
      console.error('Error fetching contacts:', err);
      setError(err.message || 'Error fetching contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Filtered & Sorted Contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((c) => {
        const matchesCategory =
          selectedCategory === 'All' || c.category === selectedCategory;

        if (!matchesCategory) return false;

        if (!searchTerm.trim()) return true;

        const term = searchTerm.toLowerCase().trim();
        return (
          c.name?.toLowerCase().includes(term) ||
          c.phone?.toLowerCase().includes(term) ||
          c.email?.toLowerCase().includes(term) ||
          c.address?.toLowerCase().includes(term) ||
          c.notes?.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return sortAsc ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      });
  }, [contacts, searchTerm, selectedCategory, sortAsc]);

  // Modal Handlers
  const handleOpenCreate = () => {
    setActiveContact(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (contact) => {
    setActiveContact(contact);
    setIsDetailOpen(false);
    setIsFormOpen(true);
  };

  const handleOpenDetail = (contact) => {
    setActiveContact(contact);
    setIsDetailOpen(true);
  };

  const handleOpenDelete = (contact) => {
    setActiveContact(contact);
    setIsDetailOpen(false);
    setIsDeleteOpen(true);
  };

  // Save Contact (Create or Update)
  const handleSaveContact = async (formData) => {
    try {
      setFormLoading(true);

      const payload = new FormData();
      payload.append('name', formData.name.trim());
      payload.append('phone', formData.phone.trim());
      payload.append('email', formData.email ? formData.email.trim() : '');
      payload.append('address', formData.address ? formData.address.trim() : '');
      payload.append('notes', formData.notes ? formData.notes.trim() : '');
      payload.append('category', formData.category || 'Other');

      if (formData.avatarFile) {
        payload.append('avatar', formData.avatarFile);
      } else if (formData.existingAvatar !== undefined) {
        payload.append('avatar', formData.existingAvatar);
      }

      const url = formData.isEdit
        ? `/api/contacts/${formData.id}`
        : '/api/contacts';
      const method = formData.isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        credentials: 'include',
        body: payload,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save contact');
      }

      if (formData.isEdit) {
        setContacts((prev) =>
          prev.map((c) => (c._id === data.contact._id ? data.contact : c))
        );
        showToast(`Updated contact "${data.contact.name}"`);
      } else {
        setContacts((prev) => [data.contact, ...prev]);
        showToast(`Created contact "${data.contact.name}"`);
      }

      setIsFormOpen(false);
      setActiveContact(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Contact
  const handleDeleteContact = async (contactId) => {
    try {
      setDeleteLoading(true);

      const res = await fetch(`/api/contacts/${contactId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete contact');
      }

      setContacts((prev) => prev.filter((c) => c._id !== contactId));
      showToast('Contact deleted successfully');
      setIsDeleteOpen(false);
      setActiveContact(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
      {/* Toast Feedback */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
              Contacts
            </h1>
            <span className="text-xs text-zinc-400 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded font-mono font-medium">
              {contacts.length} total
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Private address book for {user?.name}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Contact</span>
        </button>
      </div>

      {/* Controls Bar: Search & Category Filters */}
      <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search contacts by name, phone, email, notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-zinc-300 rounded focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 transition-colors placeholder:text-zinc-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 p-0.5 rounded"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3 h-3 text-zinc-400 mr-1 shrink-0 hidden sm:block" />
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-zinc-900 text-white font-medium'
                    : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table / Content */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-zinc-400 text-xs bg-white border border-zinc-200 rounded-md">
          <Loader2 className="w-5 h-5 animate-spin text-zinc-700 mb-2" />
          <span>Loading contacts...</span>
        </div>
      ) : (
        <ContactTable
          contacts={filteredContacts}
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          onSelectContact={handleOpenDetail}
          onEditContact={handleOpenEdit}
          onDeleteContact={handleOpenDelete}
          onAddNew={handleOpenCreate}
          onClearFilters={handleClearFilters}
          sortOrder={sortAsc ? 'asc' : 'desc'}
          onToggleSort={() => setSortAsc(!sortAsc)}
        />
      )}

      {/* Modals */}
      <ContactFormModal
        isOpen={isFormOpen}
        contact={activeContact}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveContact}
        loading={formLoading}
      />

      <ContactDetailModal
        isOpen={isDetailOpen}
        contact={activeContact}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        contact={activeContact}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteContact}
        loading={deleteLoading}
      />
    </main>
  );
};
