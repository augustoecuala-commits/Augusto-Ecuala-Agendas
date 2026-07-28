import React from 'react';
import { Contact } from '../types';
import { formatPhoneBR, getWhatsAppUrl, getInitials } from '../utils/phoneFormatter';
import { Star, MessageCircle, Edit2, Trash2, Eye, Phone, Mail } from 'lucide-react';

interface ContactTableViewProps {
  contacts: Contact[];
  onToggleFavorite: (id: string) => void;
  onSelectContact: (contact: Contact) => void;
  onEditContact: (contact: Contact) => void;
  onDeleteContact: (contact: Contact) => void;
}

export const ContactTableView: React.FC<ContactTableViewProps> = ({
  contacts,
  onToggleFavorite,
  onSelectContact,
  onEditContact,
  onDeleteContact,
}) => {
  return (
    <div id="contact-table-container" className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 w-10 text-center">Fav</th>
              <th className="py-3 px-4">Nome</th>
              <th className="py-3 px-4">Telefone</th>
              <th className="py-3 px-4">E-mail</th>
              <th className="py-3 px-4">Categoria</th>
              <th className="py-3 px-4">Empresa / Cargo</th>
              <th className="py-3 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contacts.map((contact) => {
              const formattedPhone = formatPhoneBR(contact.phone);
              const whatsAppUrl = getWhatsAppUrl(contact.phone);
              const initials = getInitials(contact.name);

              return (
                <tr
                  key={contact.id}
                  id={`table-row-${contact.id}`}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* Favorite Toggle */}
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => onToggleFavorite(contact.id)}
                      className="cursor-pointer text-slate-300 hover:text-amber-400"
                    >
                      <Star
                        className={`w-4 h-4 mx-auto ${
                          contact.isFavorite ? 'fill-amber-400 text-amber-500' : ''
                        }`}
                      />
                    </button>
                  </td>

                  {/* Name + Avatar */}
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                          contact.avatarColor || 'bg-indigo-600 text-white'
                        }`}
                      >
                        {initials}
                      </div>
                      <span
                        onClick={() => onSelectContact(contact)}
                        className="hover:text-indigo-600 cursor-pointer font-semibold"
                      >
                        {contact.name}
                      </span>
                    </div>
                  </td>

                  {/* Phone */}
                  <td className="py-3 px-4 text-slate-700 whitespace-nowrap font-mono text-xs">
                    {formattedPhone ? (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formattedPhone}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>

                  {/* Email */}
                  <td className="py-3 px-4 text-slate-600 truncate max-w-[200px]">
                    {contact.email ? (
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{contact.email}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {contact.category}
                    </span>
                  </td>

                  {/* Company/Role */}
                  <td className="py-3 px-4 text-slate-600 truncate max-w-[180px]">
                    {contact.company || contact.role ? (
                      <span>
                        {contact.company} {contact.company && contact.role ? '•' : ''} {contact.role}
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      {contact.phone && (
                        <a
                          href={whatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                          title="Conversar no WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4 fill-emerald-600" />
                        </a>
                      )}

                      <button
                        onClick={() => onSelectContact(contact)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                        title="Ver detalhes"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onEditContact(contact)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteContact(contact)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
