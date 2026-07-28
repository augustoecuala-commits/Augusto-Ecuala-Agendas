import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Contact } from '../types';

const RUNTIME_URL_KEY = 'agenda_contatos_supabase_url';
const RUNTIME_ANON_KEY = 'agenda_contatos_supabase_anon_key';

export function getSupabaseCredentials(): { url: string; key: string } {
  const env = (import.meta as any).env || {};
  const envUrl = env.VITE_SUPABASE_URL || '';
  const envKey = env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = localStorage.getItem(RUNTIME_URL_KEY) || '';
  const localKey = localStorage.getItem(RUNTIME_ANON_KEY) || '';

  return {
    url: localUrl.trim() || envUrl.trim(),
    key: localKey.trim() || envKey.trim(),
  };
}

let supabaseInstance: SupabaseClient | null = null;
let currentUrl = '';
let currentKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSupabaseCredentials();
  
  if (!url || !key) {
    return null;
  }

  if (supabaseInstance && currentUrl === url && currentKey === key) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, key);
    currentUrl = url;
    currentKey = key;
    return supabaseInstance;
  } catch (err) {
    console.error('Erro ao inicializar o Supabase:', err);
    return null;
  }
}

export function saveRuntimeSupabaseCredentials(url: string, key: string): void {
  if (url) {
    localStorage.setItem(RUNTIME_URL_KEY, url.trim());
  } else {
    localStorage.removeItem(RUNTIME_URL_KEY);
  }

  if (key) {
    localStorage.setItem(RUNTIME_ANON_KEY, key.trim());
  } else {
    localStorage.removeItem(RUNTIME_ANON_KEY);
  }

  // Reset cached instance
  supabaseInstance = null;
  currentUrl = '';
  currentKey = '';
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseCredentials();
  return Boolean(url && key);
}

// Map local Contact type to Supabase table row
function mapContactToRow(contact: Contact) {
  return {
    id: contact.id,
    name: contact.name,
    phone: contact.phone || '',
    email: contact.email || '',
    category: contact.category || 'Outros',
    company: contact.company || '',
    role: contact.role || '',
    address: contact.address || '',
    avatar_url: contact.avatarUrl || '',
    avatar_color: contact.avatarColor || '',
    is_favorite: contact.isFavorite ?? false,
    notes: contact.notes || '',
    interaction_logs: contact.interactionLogs || [],
    created_at: contact.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// Map Supabase table row to local Contact type
function mapRowToContact(row: any): Contact {
  return {
    id: String(row.id),
    name: row.name || 'Sem nome',
    phone: row.phone || '',
    email: row.email || '',
    category: row.category || 'Outros',
    company: row.company || '',
    role: row.role || '',
    address: row.address || '',
    avatarUrl: row.avatar_url || '',
    avatarColor: row.avatar_color || 'bg-blue-600 text-white',
    isFavorite: Boolean(row.is_favorite),
    notes: row.notes || '',
    interactionLogs: Array.isArray(row.interaction_logs) ? row.interaction_logs : [],
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export async function fetchContactsFromSupabase(): Promise<{ data: Contact[] | null; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: null, error: 'Supabase não configurado.' };
  }

  try {
    const { data, error } = await client
      .from('contacts')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      return { data: null, error: error.message };
    }

    const contacts = (data || []).map(mapRowToContact);
    return { data: contacts, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Falha ao buscar dados do Supabase.' };
  }
}

export async function syncAllContactsToSupabase(contacts: Contact[]): Promise<{ success: boolean; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, error: 'Supabase não configurado.' };
  }

  try {
    const rows = contacts.map(mapContactToRow);
    const { error } = await client.from('contacts').upsert(rows, { onConflict: 'id' });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message || 'Erro ao sincronizar com Supabase.' };
  }
}

export async function deleteContactFromSupabase(id: string): Promise<{ success: boolean; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, error: 'Supabase não configurado.' };
  }

  try {
    const { error } = await client.from('contacts').delete().eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message || 'Erro ao excluir no Supabase.' };
  }
}

export const SUPABASE_SQL_SETUP = `-- Script SQL para criar a tabela de contatos no Supabase
create table if not exists public.contacts (
  id text primary key,
  name text not null,
  phone text,
  email text,
  category text default 'Outros',
  company text,
  role text,
  address text,
  avatar_url text,
  avatar_color text,
  is_favorite boolean default false,
  notes text,
  interaction_logs jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Ativar RLS (Row Level Security) com acesso público/anon para leitura e escrita
alter table public.contacts enable row level security;

create policy "Permitir leitura pública" on public.contacts for select using (true);
create policy "Permitir inserção pública" on public.contacts for insert with check (true);
create policy "Permitir atualização pública" on public.contacts for update using (true);
create policy "Permitir exclusão pública" on public.contacts for delete using (true);
`;
