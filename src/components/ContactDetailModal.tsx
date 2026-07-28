import React, { useState } from 'react';
import { Contact, InteractionLog } from '../types';
import { formatPhoneBR, getWhatsAppUrl, getInitials } from '../utils/phoneFormatter';
import {
  X,
  Phone,
  Mail,
  MessageCircle,
  Building2,
  MapPin,
  Star,
  Edit2,
  Trash2,
  Plus,
  Copy,
  Check,
  Calendar,
  Clock,
  FileText
} from 'lucide-react';

interface ContactDetailModalProps {
  contact: Contact | null;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onToggleFavorite: (id: string) => void;
  onAddInteractionLog: (contactId: string, note: string) => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onAddInteractionLog,
}) => {
  if (!contact) return null;

  const [newLogNote, setNewLogNote] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const formattedPhone = formatPhoneBR(contact.phone);
  const whatsAppUrl = getWhatsAppUrl(contact.phone);
  const initials = getInitials(contact.name);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogNote.trim()) return;
    onAddInteractionLog(contact.id, newLogNote.trim());
    setNewLogNote('');
  };

  return (
    <div id="modal-contact-detail" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg border-2 border-white shadow-sm ${
                contact.avatarColor || 'bg-indigo-600 text-white'
              }`}
            >
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{contact.name}</h2>
                <button
                  onClick={() => onToggleFavorite(contact.id)}
                  className="text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      contact.isFavorite ? 'fill-amber-400 text-amber-500' : ''
                    }`}
                  />
                </button>
              </div>
              <span className="inline-flex px-2.5 py-0.5 mt-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                {contact.category}
              </span>
            </div>
          </div>

          <button
            id="btn-close-detail-modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Direct Action Bar */}
          <div className="grid grid-cols-3 gap-2">
            {contact.phone && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer text-xs font-semibold text-center"
              >
                <MessageCircle className="w-5 h-5 mb-1 fill-emerald-600 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            )}

            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer text-xs font-semibold text-center"
              >
                <Phone className="w-5 h-5 mb-1" />
                <span>Ligar</span>
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer text-xs font-semibold text-center"
              >
                <Mail className="w-5 h-5 mb-1" />
                <span>Enviar E-mail</span>
              </a>
            )}
          </div>

          {/* Contact Details List */}
          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            {contact.phone && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" /> Telefone
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{formattedPhone}</span>
                  <button
                    onClick={() => copyToClipboard(contact.phone, 'phone')}
                    className="text-slate-400 hover:text-indigo-600 p-1 cursor-pointer"
                    title="Copiar telefone"
                  >
                    {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {contact.email && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" /> E-mail
                </span>
                <div className="flex items-center gap-2 truncate max-w-[240px]">
                  <span className="font-semibold text-slate-800 truncate">{contact.email}</span>
                  <button
                    onClick={() => copyToClipboard(contact.email || '', 'email')}
                    className="text-slate-400 hover:text-indigo-600 p-1 cursor-pointer flex-shrink-0"
                    title="Copiar e-mail"
                  >
                    {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {(contact.company || contact.role) && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" /> Empresa / Cargo
                </span>
                <span className="font-semibold text-slate-800">
                  {contact.company} {contact.role ? `(${contact.role})` : ''}
                </span>
              </div>
            )}

            {contact.address && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" /> Endereço
                </span>
                <span className="font-semibold text-slate-800 text-right max-w-[220px]">
                  {contact.address}
                </span>
              </div>
            )}
          </div>

          {/* Notes Section */}
          {contact.notes && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Observações Gerais
              </h4>
              <div className="bg-amber-50/60 border border-amber-200/80 p-3.5 rounded-xl text-sm text-slate-700 whitespace-pre-wrap">
                {contact.notes}
              </div>
            </div>
          )}

          {/* Interaction Timeline / Call Logs */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Histórico de Interações & Notas
            </h4>

            {/* Add Log Form */}
            <form onSubmit={handleAddLog} className="mb-3 flex gap-2">
              <input
                type="text"
                value={newLogNote}
                onChange={(e) => setNewLogNote(e.target.value)}
                placeholder="Registrar ligação, reunião ou aviso..."
                className="flex-1 px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Registrar
              </button>
            </form>

            {/* Timeline List */}
            {contact.interactionLogs && contact.interactionLogs.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {contact.interactionLogs.map((log: InteractionLog) => (
                  <div key={log.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/70 text-xs text-slate-700">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(log.date).toLocaleDateString('pt-BR')} às {new Date(log.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium">{log.note}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Nenhum registro no histórico até o momento.</p>
            )}
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between rounded-b-2xl">
          <button
            onClick={() => {
              onDelete(contact);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Excluir Contato
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(contact);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
            >
              <Edit2 className="w-4 h-4" /> Editar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
