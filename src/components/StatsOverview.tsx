import React from 'react';
import { Users, Star, Building2, HardDrive } from 'lucide-react';
import { Contact } from '../types';
import { getDatabaseSizeEstimate, getLastSavedTimestamp } from '../utils/storage';

interface StatsOverviewProps {
  contacts: Contact[];
  onSelectCategoryFilter: (category: string) => void;
  onToggleFavoritesFilter: () => void;
  showingFavoritesOnly: boolean;
  selectedCategory: string;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  contacts,
  onSelectCategoryFilter,
  onToggleFavoritesFilter,
  showingFavoritesOnly,
  selectedCategory,
}) => {
  const total = contacts.length;
  const favorites = contacts.filter((c) => c.isFavorite).length;

  const categoriesSet = new Set(contacts.map((c) => c.category));
  const categoriesCount = categoriesSet.size;

  const dbSize = getDatabaseSizeEstimate(contacts);
  const lastSaved = getLastSavedTimestamp();
  const formattedLastSaved = lastSaved 
    ? new Date(lastSaved).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) 
    : 'Agora';

  return (
    <div id="stats-overview-container" className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
      
      {/* Total Contacts Card */}
      <div
        id="stat-card-total"
        onClick={() => onSelectCategoryFilter('Todos')}
        className={`bg-white rounded-xl p-3.5 sm:p-4 border transition-all cursor-pointer ${
          selectedCategory === 'Todos' && !showingFavoritesOnly
            ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-xs'
            : 'border-slate-200 hover:border-indigo-300 hover:shadow-xs'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Total na Base</span>
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-bold text-slate-900">{total}</span>
          <span className="text-xs text-slate-400">contatos</span>
        </div>
      </div>

      {/* Favorites Card */}
      <div
        id="stat-card-favorites"
        onClick={onToggleFavoritesFilter}
        className={`bg-white rounded-xl p-3.5 sm:p-4 border transition-all cursor-pointer ${
          showingFavoritesOnly
            ? 'border-amber-500 ring-2 ring-amber-100 shadow-xs'
            : 'border-slate-200 hover:border-amber-300 hover:shadow-xs'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Favoritos</span>
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-bold text-slate-900">{favorites}</span>
          <span className="text-xs text-slate-400">destacados</span>
        </div>
      </div>

      {/* Categories Card */}
      <div
        id="stat-card-categories"
        className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Categorias</span>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-bold text-slate-900">{categoriesCount}</span>
          <span className="text-xs text-slate-400">grupos</span>
        </div>
      </div>

      {/* Database Size / Sync Status Card */}
      <div
        id="stat-card-storage"
        className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Tamanho da Base</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <HardDrive className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-xl sm:text-2xl font-bold text-slate-900">{dbSize}</span>
          <span className="text-[11px] text-slate-400">Salvo {formattedLastSaved}</span>
        </div>
      </div>

    </div>
  );
};
