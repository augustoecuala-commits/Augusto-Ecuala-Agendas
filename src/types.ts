export type ContactCategory = 'Trabalho' | 'Família' | 'Amigos' | 'Clientes' | 'Outros' | string;

export interface InteractionLog {
  id: string;
  date: string;
  note: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  category: ContactCategory;
  company?: string;
  role?: string;
  address?: string;
  avatarUrl?: string;
  avatarColor?: string;
  isFavorite: boolean;
  notes?: string;
  interactionLogs?: InteractionLog[];
  createdAt: string;
  updatedAt: string;
}

export type ViewMode = 'grid' | 'table';

export type SortOption = 'name-asc' | 'name-desc' | 'recent' | 'company';

export interface FilterState {
  search: string;
  category: string;
  favoritesOnly: boolean;
  sortBy: SortOption;
}
