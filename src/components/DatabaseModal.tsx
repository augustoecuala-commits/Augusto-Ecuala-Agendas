import React, { useState, useEffect } from 'react';
import { Contact } from '../types';
import {
  exportBaseToJSON,
  exportBaseToCSV,
  importContactsFromJSONText,
  getDatabaseSizeEstimate,
  getLastSavedTimestamp,
  resetBaseToInitial
} from '../utils/storage';
import {
  getSupabaseCredentials,
  saveRuntimeSupabaseCredentials,
  isSupabaseConfigured,
  fetchContactsFromSupabase,
  syncAllContactsToSupabase,
  SUPABASE_SQL_SETUP
} from '../utils/supabase';
import {
  X,
  Database,
  Download,
  Upload,
  RotateCcw,
  HardDrive,
  Copy,
  Check,
  FileJson,
  FileSpreadsheet,
  AlertTriangle,
  Cloud,
  CloudLightning,
  RefreshCw,
  Key,
  Globe,
  Code2
} from 'lucide-react';

interface DatabaseModalProps {
  isOpen: boolean;
  contacts: Contact[];
  onClose: () => void;
  onUpdateContacts: (updated: Contact[]) => void;
}

export const DatabaseModal: React.FC<DatabaseModalProps> = ({
  isOpen,
  contacts,
  onClose,
  onUpdateContacts,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'local' | 'supabase'>('supabase');
  
  // Local Backup State
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
  const [copiedJSON, setCopiedJSON] = useState(false);

  // Supabase Config State
  const initialCreds = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(initialCreds.url);
  const [supabaseKey, setSupabaseKey] = useState(initialCreds.key);
  const [isConfigured, setIsConfigured] = useState(isSupabaseConfigured());
  const [syncing, setSyncing] = useState(false);
  const [supabaseMsg, setSupabaseMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedSQL, setCopiedSQL] = useState(false);
  const [showSQLScript, setShowSQLScript] = useState(false);

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setSupabaseUrl(creds.url);
    setSupabaseKey(creds.key);
    setIsConfigured(isSupabaseConfigured());
  }, [isOpen]);

  const dbSize = getDatabaseSizeEstimate(contacts);

  const handleExportJSON = () => {
    exportBaseToJSON(contacts);
  };

  const handleExportCSV = () => {
    exportBaseToCSV(contacts);
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(contacts, null, 2));
    setCopiedJSON(true);
    setTimeout(() => setCopiedJSON(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        const imported = importContactsFromJSONText(content);
        onUpdateContacts(imported);
        setImportSuccessMsg(`Sucesso! ${imported.length} contatos carregados na base.`);
        setImportError(null);
      } catch (err: any) {
        setImportError(err.message || 'Arquivo inválido.');
        setImportSuccessMsg(null);
      }
    };
    reader.readAsText(file);
  };

  const handleTextImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) return;

    try {
      const imported = importContactsFromJSONText(importText);
      onUpdateContacts(imported);
      setImportSuccessMsg(`Sucesso! ${imported.length} contatos restaurados na base.`);
      setImportError(null);
      setImportText('');
    } catch (err: any) {
      setImportError(err.message || 'Erro de formato JSON.');
      setImportSuccessMsg(null);
    }
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja restaurar a base aos dados de exemplo originais?')) {
      const initial = resetBaseToInitial();
      onUpdateContacts(initial);
      setImportSuccessMsg('Base de contatos restaurada com sucesso para o padrão inicial.');
      setImportError(null);
    }
  };

  const handleSaveSupabaseConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    saveRuntimeSupabaseCredentials(supabaseUrl, supabaseKey);
    const configured = isSupabaseConfigured();
    setIsConfigured(configured);

    if (!configured) {
      setSupabaseMsg({ type: 'error', text: 'Informe a URL e a Anon Key do Supabase para conectar.' });
      return;
    }

    setSyncing(true);
    setSupabaseMsg(null);

    // Test connection by fetching contacts
    const res = await fetchContactsFromSupabase();
    setSyncing(false);

    if (res.error) {
      setSupabaseMsg({
        type: 'error',
        text: `Erro ao conectar: ${res.error}. Verifique se a tabela 'contacts' existe no Supabase.`,
      });
    } else {
      setSupabaseMsg({
        type: 'success',
        text: `Conectado com sucesso ao Supabase! ${res.data?.length || 0} contatos encontrados na nuvem.`,
      });
      if (res.data && res.data.length > 0) {
        onUpdateContacts(res.data);
      }
    }
  };

  const handlePushToSupabase = async () => {
    if (!isConfigured) {
      setSupabaseMsg({ type: 'error', text: 'Configure as credenciais do Supabase primeiro.' });
      return;
    }
    setSyncing(true);
    setSupabaseMsg(null);

    const res = await syncAllContactsToSupabase(contacts);
    setSyncing(false);

    if (res.success) {
      setSupabaseMsg({
        type: 'success',
        text: `Todos os ${contacts.length} contatos foram sincronizados para a tabela 'contacts' no Supabase!`,
      });
    } else {
      setSupabaseMsg({
        type: 'error',
        text: `Falha na sincronização: ${res.error}`,
      });
    }
  };

  const handlePullFromSupabase = async () => {
    if (!isConfigured) {
      setSupabaseMsg({ type: 'error', text: 'Configure as credenciais do Supabase primeiro.' });
      return;
    }
    setSyncing(true);
    setSupabaseMsg(null);

    const res = await fetchContactsFromSupabase();
    setSyncing(false);

    if (res.error) {
      setSupabaseMsg({
        type: 'error',
        text: `Erro ao baixar dados do Supabase: ${res.error}`,
      });
    } else if (res.data) {
      onUpdateContacts(res.data);
      setSupabaseMsg({
        type: 'success',
        text: `Base atualizada com ${res.data.length} contatos baixados do Supabase!`,
      });
    }
  };

  const handleCopySQL = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopiedSQL(true);
    setTimeout(() => setCopiedSQL(false), 2000);
  };

  return (
    <div id="modal-database-mgmt" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Gestão da Base de Dados</h2>
              <p className="text-xs text-slate-500">Sincronização em nuvem Supabase & backups locais</p>
            </div>
          </div>
          <button
            id="btn-close-db-modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-5 pt-3 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('supabase')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'supabase'
                ? 'border-emerald-600 text-emerald-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Cloud className="w-4 h-4 text-emerald-600" />
            <span>Nuvem Supabase</span>
            {isConfigured && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('local')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'local'
                ? 'border-indigo-600 text-indigo-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <HardDrive className="w-4 h-4 text-indigo-600" />
            <span>Backup Local & JSON/CSV</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-6">

          {activeTab === 'supabase' ? (
            <div className="space-y-5">
              
              {/* Supabase Status Banner */}
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                isConfigured ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-amber-50/70 border-amber-200 text-amber-900'
              }`}>
                <CloudLightning className={`w-5 h-5 mt-0.5 flex-shrink-0 ${isConfigured ? 'text-emerald-600' : 'text-amber-600'}`} />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">
                      {isConfigured ? 'Supabase Conectado' : 'Aguardando Credenciais do Supabase'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isConfigured ? 'Ativo' : 'Pendente'}
                    </span>
                  </div>
                  <p className="mt-1 opacity-90 leading-relaxed">
                    {isConfigured
                      ? 'Suas variáveis do Supabase estão ativas. A agenda sincroniza os contatos diretamente com o seu projeto Supabase.'
                      : 'Cole a URL e a chave anon key do seu projeto Supabase abaixo ou defina no arquivo .env para persistência contínua na nuvem.'}
                  </p>
                </div>
              </div>

              {/* Supabase Form */}
              <form onSubmit={handleSaveSupabaseConfig} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-indigo-600" />
                  Variáveis do Supabase
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    Supabase URL (VITE_SUPABASE_URL)
                  </label>
                  <input
                    type="text"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    placeholder="https://xyzcompany.supabase.co"
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-slate-400" />
                    Supabase Anon Key (VITE_SUPABASE_ANON_KEY)
                  </label>
                  <input
                    type="password"
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="submit"
                    disabled={syncing}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {syncing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Salvar & Testar Conexão</span>
                  </button>

                  {isConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        setSupabaseUrl('');
                        setSupabaseKey('');
                        saveRuntimeSupabaseCredentials('', '');
                        setIsConfigured(false);
                        setSupabaseMsg({ type: 'success', text: 'Credenciais removidas.' });
                      }}
                      className="text-xs text-rose-600 hover:underline cursor-pointer"
                    >
                      Remover credenciais
                    </button>
                  )}
                </div>
              </form>

              {/* Feedback messages */}
              {supabaseMsg && (
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  supabaseMsg.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}>
                  {supabaseMsg.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  )}
                  <span>{supabaseMsg.text}</span>
                </div>
              )}

              {/* Actions & Sync Buttons */}
              {isConfigured && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={handlePushToSupabase}
                    disabled={syncing}
                    className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 rounded-xl transition-all cursor-pointer font-semibold text-xs text-slate-800 group shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span>Enviar Base Local para Supabase</span>
                  </button>

                  <button
                    onClick={handlePullFromSupabase}
                    disabled={syncing}
                    className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 rounded-xl transition-all cursor-pointer font-semibold text-xs text-slate-800 group shadow-2xs"
                  >
                    <Download className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform" />
                    <span>Baixar Dados do Supabase</span>
                  </button>
                </div>
              )}

              {/* SQL Script Accordion */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setShowSQLScript(!showSQLScript)}
                    className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <Code2 className="w-4 h-4 text-indigo-600" />
                    <span>Script SQL para criar a tabela 'contacts' no Supabase</span>
                  </button>

                  <button
                    onClick={handleCopySQL}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                  >
                    {copiedSQL ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSQL ? 'Copiado!' : 'Copiar SQL'}</span>
                  </button>
                </div>

                {showSQLScript && (
                  <div className="mt-3">
                    <pre className="p-3 bg-slate-900 text-emerald-400 text-[11px] font-mono rounded-lg overflow-x-auto max-h-48 leading-relaxed">
                      {SUPABASE_SQL_SETUP}
                    </pre>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Cole este script no <strong>SQL Editor</strong> do seu painel Supabase para criar a estrutura necessária.
                    </p>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Status Banner */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Registros na Base</span>
                  <span className="text-xl font-bold text-slate-900">{contacts.length} contatos</span>
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Tamanho Ocupado</span>
                  <span className="text-xl font-bold text-slate-900">{dbSize}</span>
                </div>
              </div>

              {/* Export Section */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Exportar & Backup
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={handleExportJSON}
                    className="flex items-center gap-3 p-3.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl hover:shadow-2xs transition-all text-left cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FileJson className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-semibold text-sm text-slate-900 block">Backup JSON</span>
                      <span className="text-xs text-slate-500">Salvar cópia completa</span>
                    </div>
                  </button>

                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-3 p-3.5 bg-white border border-slate-200 hover:border-emerald-300 rounded-xl hover:shadow-2xs transition-all text-left cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-semibold text-sm text-slate-900 block">Planilha CSV</span>
                      <span className="text-xs text-slate-500">Exportar para Excel</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Import Section */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Importar / Restaurar Base
                </h3>

                {/* File upload input */}
                <div className="mb-3">
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-300 transition-all">
                    <div className="flex flex-col items-center justify-center pt-2 pb-3">
                      <Upload className="w-6 h-6 text-slate-400 mb-1" />
                      <p className="text-xs font-medium text-slate-700">Clique para selecionar um arquivo .JSON de backup</p>
                      <p className="text-[11px] text-slate-400">Suporta arquivos gerados anteriormente por esta agenda</p>
                    </div>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Direct JSON input */}
                <form onSubmit={handleTextImport} className="space-y-2">
                  <textarea
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="Ou cole aqui o código JSON dos contatos para restaurar..."
                    rows={3}
                    className="w-full p-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={!importText.trim()}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Restaurar do Texto JSON
                  </button>
                </form>

                {/* Success and Error Feedback Messages */}
                {importSuccessMsg && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{importSuccessMsg}</span>
                  </div>
                )}

                {importError && (
                  <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span>{importError}</span>
                  </div>
                )}
              </div>

              {/* Reset & Advanced Tools */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={handleCopyJSON}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {copiedJSON ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedJSON ? 'Copiado!' : 'Copiar JSON Bruto'}</span>
                </button>

                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Padrão de Fábrica</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

