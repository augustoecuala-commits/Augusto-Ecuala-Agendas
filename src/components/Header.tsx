import React from 'react';
import { UserPlus, Database, Download, Sparkles } from 'lucide-react';

interface HeaderProps {
  totalContacts: number;
  favoritesCount: number;
  onOpenNewContact: () => void;
  onOpenDatabaseModal: () => void;
  onExportCSV: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalContacts,
  favoritesCount,
  onOpenNewContact,
  onOpenDatabaseModal,
  onExportCSV,
}) => {
  return (
    <header id="header-container" className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Title and Badge */}
          <div className="flex items-center gap-3">
            <div id="brand-logo" className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Agenda de Contatos
                </h1>
                <span id="base-status-badge" className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  Base Ativa
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Gestão centralizada com {totalContacts} contatos ({favoritesCount} favoritos)
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              id="btn-export-csv-header"
              onClick={onExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Exportar base em formato CSV para Excel"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Exportar</span> CSV
            </button>

            <button
              id="btn-open-database-modal"
              onClick={onOpenDatabaseModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
              title="Gerenciar base de dados, backups e importações"
            >
              <Database className="w-4 h-4 text-indigo-600" />
              <span>Base de Dados</span>
            </button>

            <button
              id="btn-new-contact-header"
              onClick={onOpenNewContact}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-200 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
