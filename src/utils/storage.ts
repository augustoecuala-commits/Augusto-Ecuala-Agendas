import { Contact } from '../types';
import { INITIAL_CONTACTS } from '../data/initialContacts';

const STORAGE_KEY = 'agenda_contatos_db_v1';
const BACKUP_TIMESTAMP_KEY = 'agenda_contatos_last_backup';

export function loadContactsFromStorage(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed initial data
      saveContactsToStorage(INITIAL_CONTACTS);
      return INITIAL_CONTACTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_CONTACTS;
  } catch (error) {
    console.error('Erro ao carregar contatos da base:', error);
    return INITIAL_CONTACTS;
  }
}

export function saveContactsToStorage(contacts: Contact[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    localStorage.setItem(BACKUP_TIMESTAMP_KEY, new Date().toISOString());
  } catch (error) {
    console.error('Erro ao salvar contatos na base:', error);
  }
}

export function getLastSavedTimestamp(): string | null {
  return localStorage.getItem(BACKUP_TIMESTAMP_KEY);
}

export function exportBaseToJSON(contacts: Contact[]): void {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(contacts, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  const fileName = `agenda_contatos_backup_${new Date().toISOString().slice(0, 10)}.json`;
  downloadAnchor.setAttribute("download", fileName);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportBaseToCSV(contacts: Contact[]): void {
  const headers = ['Nome', 'Telefone', 'Email', 'Categoria', 'Empresa', 'Cargo', 'Favorito', 'Notas'];
  
  const rows = contacts.map(c => [
    `"${(c.name || '').replace(/"/g, '""')}"`,
    `"${(c.phone || '').replace(/"/g, '""')}"`,
    `"${(c.email || '').replace(/"/g, '""')}"`,
    `"${(c.category || '').replace(/"/g, '""')}"`,
    `"${(c.company || '').replace(/"/g, '""')}"`,
    `"${(c.role || '').replace(/"/g, '""')}"`,
    c.isFavorite ? 'Sim' : 'Não',
    `"${(c.notes || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `agenda_contatos_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function importContactsFromJSONText(jsonText: string): Contact[] {
  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      throw new Error('Formato inválido. Esperado uma lista de contatos.');
    }
    // Clean and validate
    const validated: Contact[] = parsed.map((item: any, idx: number) => ({
      id: item.id || `imp-${Date.now()}-${idx}`,
      name: item.name || 'Sem nome',
      phone: item.phone || '',
      email: item.email || '',
      category: item.category || 'Outros',
      company: item.company || '',
      role: item.role || '',
      address: item.address || '',
      avatarColor: item.avatarColor || 'bg-blue-600 text-white',
      isFavorite: Boolean(item.isFavorite),
      notes: item.notes || '',
      interactionLogs: Array.isArray(item.interactionLogs) ? item.interactionLogs : [],
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString()
    }));
    return validated;
  } catch (err: any) {
    throw new Error('Erro ao processar JSON: ' + (err.message || 'Arquivo inválido.'));
  }
}

export function resetBaseToInitial(): Contact[] {
  saveContactsToStorage(INITIAL_CONTACTS);
  return INITIAL_CONTACTS;
}

export function getDatabaseSizeEstimate(contacts: Contact[]): string {
  const bytes = new Blob([JSON.stringify(contacts)]).size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
