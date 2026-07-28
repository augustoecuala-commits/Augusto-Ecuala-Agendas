import React, { useState, useEffect, useMemo } from 'react';
import { Contact, FilterState, ViewMode } from './types';
import {
  loadContactsFromStorage,
  saveContactsToStorage,
  exportBaseToCSV,
  resetBaseToInitial,
} from './utils/storage';
import {
  isSupabaseConfigured,
  fetchContactsFromSupabase,
  syncAllContactsToSupabase,
  deleteContactFromSupabase,
} from './utils/supabase';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { SearchBar } from './components/SearchBar';
import { ContactCard } from './components/ContactCard';
import { ContactTableView } from './components/ContactTableView';
import { ContactDetailModal } from './components/ContactDetailModal';
import { ContactFormModal } from './components/ContactFormModal';
import { DatabaseModal } from './components/DatabaseModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EmptyState } from './components/EmptyState';
import { getRandomAvatarColor } from './utils/phoneFormatter';

export default function App() {
  // State
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [filter, setFilter] = useState<FilterState>({
    search: '',
    category: 'Todos',
    favoritesOnly: false,
    sortBy: 'name-asc',
  });

  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [contactToEdit, setContactToEdit] = useState<Contact | null>(null);

  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);

  // Load initial contacts from Supabase if configured, or local storage on mount
  useEffect(() => {
    async function initData() {
      const local = loadContactsFromStorage();
      if (isSupabaseConfigured()) {
        const { data, error } = await fetchContactsFromSupabase();
        if (!error && data && data.length > 0) {
          setContacts(data);
          saveContactsToStorage(data);
          setIsLoaded(true);
          return;
        }
      }
      setContacts(local);
      setIsLoaded(true);
    }

    initData();
  }, []);

  // Save changes whenever contacts update (Local Storage + Supabase)
  const handleUpdateContacts = (updated: Contact[]) => {
    setContacts(updated);
    saveContactsToStorage(updated);
    
    if (isSupabaseConfigured()) {
      syncAllContactsToSupabase(updated).catch((err) =>
        console.error('Erro na sincronização de fundo do Supabase:', err)
      );
    }
  };


  // Toggle Favorite
  const handleToggleFavorite = (id: string) => {
    const updated = contacts.map((c) =>
      c.id === id ? { ...c, isFavorite: !c.isFavorite, updatedAt: new Date().toISOString() } : c
    );
    handleUpdateContacts(updated);

    if (selectedContact && selectedContact.id === id) {
      setSelectedContact((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  // Add / Save Contact Form
  const handleSaveContact = (contactData: Partial<Contact>) => {
    if (contactToEdit) {
      // Edit existing
      const updated = contacts.map((c) =>
        c.id === contactToEdit.id
          ? {
              ...c,
              ...contactData,
              updatedAt: new Date().toISOString(),
            } as Contact
          : c
      );
      handleUpdateContacts(updated);
    } else {
      // Create new
      const newContact: Contact = {
        id: `cnt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: contactData.name || 'Sem nome',
        phone: contactData.phone || '',
        email: contactData.email || '',
        category: contactData.category || 'Outros',
        company: contactData.company || '',
        role: contactData.role || '',
        address: contactData.address || '',
        avatarColor: contactData.avatarColor || getRandomAvatarColor(),
        isFavorite: Boolean(contactData.isFavorite),
        notes: contactData.notes || '',
        interactionLogs: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      handleUpdateContacts([newContact, ...contacts]);
    }
    setContactToEdit(null);
  };

  // Add interaction log
  const handleAddInteractionLog = (contactId: string, note: string) => {
    const newLog = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString(),
      note,
    };

    const updated = contacts.map((c) => {
      if (c.id === contactId) {
        const logs = c.interactionLogs ? [newLog, ...c.interactionLogs] : [newLog];
        return { ...c, interactionLogs: logs, updatedAt: new Date().toISOString() };
      }
      return c;
    });

    handleUpdateContacts(updated);

    if (selectedContact && selectedContact.id === contactId) {
      setSelectedContact((prev) =>
        prev
          ? {
              ...prev,
              interactionLogs: prev.interactionLogs ? [newLog, ...prev.interactionLogs] : [newLog],
            }
          : null
      );
    }
  };

  // Delete contact
  const handleConfirmDelete = () => {
    if (!contactToDelete) return;
    const deletedId = contactToDelete.id;
    const updated = contacts.filter((c) => c.id !== deletedId);
    handleUpdateContacts(updated);
    
    if (isSupabaseConfigured()) {
      deleteContactFromSupabase(deletedId).catch((err) =>
        console.error('Erro ao excluir do Supabase:', err)
      );
    }

    setContactToDelete(null);
    if (selectedContact && selectedContact.id === deletedId) {
      setSelectedContact(null);
    }
  };

  // Categories list derived from current contacts
  const existingCategories = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [contacts]);

  // Filter & Sort contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((c) => {
        // Search query check
        if (filter.search.trim()) {
          const q = filter.search.toLowerCase().trim();
          const matchName = c.name.toLowerCase().includes(q);
          const matchPhone = c.phone.includes(q);
          const matchEmail = c.email?.toLowerCase().includes(q);
          const matchCompany = c.company?.toLowerCase().includes(q);
          const matchRole = c.role?.toLowerCase().includes(q);
          const matchNotes = c.notes?.toLowerCase().includes(q);
          const matchAddress = c.address?.toLowerCase().includes(q);

          if (!matchName && !matchPhone && !matchEmail && !matchCompany && !matchRole && !matchNotes && !matchAddress) {
            return false;
          }
        }

        // Favorites filter
        if (filter.favoritesOnly && !c.isFavorite) {
          return false;
        }

        // Category filter
        if (filter.category !== 'Todos' && c.category !== filter.category) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filter.sortBy === 'name-asc') {
          return a.name.localeCompare(b.name, 'pt-BR');
        } else if (filter.sortBy === 'name-desc') {
          return b.name.localeCompare(a.name, 'pt-BR');
        } else if (filter.sortBy === 'recent') {
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        } else if (filter.sortBy === 'company') {
          return (a.company || 'ZZZ').localeCompare(b.company || 'ZZZ', 'pt-BR');
        }
        return 0;
      });
  }, [contacts, filter]);

  const favoritesCount = useMemo(() => contacts.filter((c) => c.isFavorite).length, [contacts]);

  const hasActiveFilters = Boolean(
    filter.search || filter.favoritesOnly || filter.category !== 'Todos'
  );

  const clearAllFilters = () => {
    setFilter({
      search: '',
      category: 'Todos',
      favoritesOnly: false,
      sortBy: 'name-asc',
    });
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-500 font-medium text-sm flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          Carregando base de dados de contatos...
        </div>
      </div>
    );
  }

  return (
    <div id="app-root" className="min-h-screen bg-slate-50/60 text-slate-800 flex flex-col font-sans">
      
      {/* Top Navigation Bar */}
      <Header
        totalContacts={contacts.length}
        favoritesCount={favoritesCount}
        onOpenNewContact={() => {
          setContactToEdit(null);
          setIsFormOpen(true);
        }}
        onOpenDatabaseModal={() => setIsDbModalOpen(true)}
        onExportCSV={() => exportBaseToCSV(contacts)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Metric Cards Banner */}
        <StatsOverview
          contacts={contacts}
          onSelectCategoryFilter={(cat) => setFilter((prev) => ({ ...prev, category: cat, favoritesOnly: false }))}
          onToggleFavoritesFilter={() => setFilter((prev) => ({ ...prev, favoritesOnly: !prev.favoritesOnly }))}
          showingFavoritesOnly={filter.favoritesOnly}
          selectedCategory={filter.category}
        />

        {/* Search, Sorting & Categories Toolbar */}
        <SearchBar
          filter={filter}
          setFilter={setFilter}
          categories={existingCategories}
          viewMode={viewMode}
          setViewMode={setViewMode}
          totalFilteredCount={filteredContacts.length}
        />

        {/* Contacts Content Section */}
        {filteredContacts.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            onClearFilters={clearAllFilters}
            onOpenNewContact={() => {
              setContactToEdit(null);
              setIsFormOpen(true);
            }}
            onResetDatabase={() => {
              const res = resetBaseToInitial();
              setContacts(res);
            }}
          />
        ) : viewMode === 'grid' ? (
          <div id="contacts-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onToggleFavorite={handleToggleFavorite}
                onSelectContact={(c) => setSelectedContact(c)}
                onEditContact={(c) => {
                  setContactToEdit(c);
                  setIsFormOpen(true);
                }}
                onDeleteContact={(c) => setContactToDelete(c)}
              />
            ))}
          </div>
        ) : (
          <ContactTableView
            contacts={filteredContacts}
            onToggleFavorite={handleToggleFavorite}
            onSelectContact={(c) => setSelectedContact(c)}
            onEditContact={(c) => {
              setContactToEdit(c);
              setIsFormOpen(true);
            }}
            onDeleteContact={(c) => setContactToDelete(c)}
          />
        )}

      </main>

      {/* Modals */}
      <ContactFormModal
        isOpen={isFormOpen}
        contactToEdit={contactToEdit}
        onClose={() => {
          setIsFormOpen(false);
          setContactToEdit(null);
        }}
        onSave={handleSaveContact}
        existingCategories={existingCategories}
      />

      <ContactDetailModal
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
        onEdit={(c) => {
          setContactToEdit(c);
          setIsFormOpen(true);
        }}
        onDelete={(c) => setContactToDelete(c)}
        onToggleFavorite={handleToggleFavorite}
        onAddInteractionLog={handleAddInteractionLog}
      />

      <DatabaseModal
        isOpen={isDbModalOpen}
        contacts={contacts}
        onClose={() => setIsDbModalOpen(false)}
        onUpdateContacts={handleUpdateContacts}
      />

      <DeleteConfirmModal
        contact={contactToDelete}
        onClose={() => setContactToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Agenda de Contatos — Armazenamento seguro e persistência local da base.</p>
        </div>
      </footer>

    </div>
  );
}
