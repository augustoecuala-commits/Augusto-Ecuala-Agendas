import React from 'react';
import { Search, X, Star, LayoutGrid, Table, ArrowUpDown, Filter } from 'lucide-react';
import { FilterState, SortOption, ViewMode } from '../types';

interface SearchBarProps {
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  categories: string[];
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  totalFilteredCount: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  filter,
  setFilter,
  categories,
  viewMode,
  setViewMode,
  totalFilteredCount,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter((prev) => ({ ...prev, search: e.target.value }));
  };

  const clearSearch = () => {
    setFilter((prev) => ({ ...prev, search: '' }));
  };

  const handleCategoryClick = (category: string) => {
    setFilter((prev) => ({
      ...prev,
      category: prev.category === category ? 'Todos' : category,
    }));
  };

  const toggleFavorites = () => {
    setFilter((prev) => ({ ...prev, favoritesOnly: !prev.favoritesOnly }));
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter((prev) => ({ ...prev, sortBy: e.target.value as SortOption }));
  };

  return (
    <div id="search-bar-container" className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-2xs">
      
      {/* Top Search Input & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            id="input-search-contacts"
            value={filter.search}
            onChange={handleSearchChange}
            placeholder="Buscar por nome, telefone, email, empresa, cargo ou nota..."
            className="w-full pl-10 pr-10 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all placeholder:text-slate-400"
          />
          {filter.search && (
            <button
              id="btn-clear-search"
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & View Mode Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          
          {/* Sorting Dropdown */}
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none" />
            <select
              id="select-sort-by"
              value={filter.sortBy}
              onChange={handleSortChange}
              className="pl-8 pr-8 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
            >
              <option value="name-asc">Nome (A - Z)</option>
              <option value="name-desc">Nome (Z - A)</option>
              <option value="recent">Mais Recentes</option>
              <option value="company">Por Empresa</option>
            </select>
          </div>

          {/* View Mode Toggle Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              id="btn-view-grid"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-indigo-600 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Cartões"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="btn-view-table"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-600 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Tabela / Planilha"
            >
              <Table className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Category Pills & Filters */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Categorias:
          </span>

          <button
            id="pill-cat-todos"
            onClick={() => handleCategoryClick('Todos')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter.category === 'Todos' && !filter.favoritesOnly
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos
          </button>

          <button
            id="pill-cat-favoritos"
            onClick={toggleFavorites}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1 ${
              filter.favoritesOnly
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <Star className={`w-3 h-3 ${filter.favoritesOnly ? 'fill-white' : 'fill-amber-400 text-amber-500'}`} />
            Favoritos
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              id={`pill-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => handleCategoryClick(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                filter.category === cat && !filter.favoritesOnly
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Counter of matches */}
        <div className="text-xs text-slate-500 font-medium ml-auto">
          {totalFilteredCount} {totalFilteredCount === 1 ? 'contato encontrado' : 'contatos encontrados'}
        </div>

      </div>

    </div>
  );
};
