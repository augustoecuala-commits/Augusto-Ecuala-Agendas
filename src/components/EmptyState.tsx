import React from 'react';
import { UserPlus, Search, RotateCcw, Users } from 'lucide-react';

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
  onOpenNewContact: () => void;
  onResetDatabase: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  hasFilters,
  onClearFilters,
  onOpenNewContact,
  onResetDatabase,
}) => {
  return (
    <div id="empty-state-container" className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center my-6 max-w-lg mx-auto shadow-2xs">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center mb-4">
        {hasFilters ? <Search className="w-8 h-8" /> : <Users className="w-8 h-8" />}
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-1">
        {hasFilters ? 'Nenhum contato encontrado' : 'Sua base de contatos está vazia'}
      </h3>

      <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">
        {hasFilters
          ? 'Tente ajustar sua busca ou remover os filtros selecionados para ver mais contatos.'
          : 'Comece adicionando seu primeiro contato ou recarregue a base de contatos com dados de exemplo.'}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {hasFilters ? (
          <button
            onClick={onClearFilters}
            className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
          >
            Limpar Filtros e Busca
          </button>
        ) : (
          <>
            <button
              onClick={onOpenNewContact}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-200 transition-colors cursor-pointer flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Adicionar Primeiro Contato
            </button>

            <button
              onClick={onResetDatabase}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Carregar Dados de Exemplo
            </button>
          </>
        )}
      </div>
    </div>
  );
};
