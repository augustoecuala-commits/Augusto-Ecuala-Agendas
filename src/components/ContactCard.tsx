import React from 'react';
import { Contact } from '../types';
import { formatPhoneBR, getWhatsAppUrl, getInitials } from '../utils/phoneFormatter';
import { Star, Phone, Mail, MessageCircle, Building2, MapPin, MoreVertical, Edit2, Trash2, Eye } from 'lucide-react';

interface ContactCardProps {
  contact: Contact;
  onToggleFavorite: (id: string) => void;
  onSelectContact: (contact: Contact) => void;
  onEditContact: (contact: Contact) => void;
  onDeleteContact: (contact: Contact) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  onToggleFavorite,
  onSelectContact,
  onEditContact,
  onDeleteContact,
}) => {
  const formattedPhone = formatPhoneBR(contact.phone);
  const whatsAppUrl = getWhatsAppUrl(contact.phone);
  const initials = getInitials(contact.name);

  // Category badge colors
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Trabalho':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Clientes':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Família':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Amigos':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div
      id={`contact-card-${contact.id}`}
      className="bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
    >
      
      {/* Top Header Section */}
      <div className="p-4 sm:p-5">
        
        <div className="flex items-start justify-between gap-3">
          
          {/* Avatar & Name */}
          <div className="flex items-center gap-3 min-w-0">
            {contact.avatarUrl ? (
              <img
                src={contact.avatarUrl}
                alt={contact.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 flex-shrink-0"
              />
            ) : (
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 border-2 border-white shadow-2xs ${
                  contact.avatarColor || 'bg-indigo-600 text-white'
                }`}
              >
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3
                  onClick={() => onSelectContact(contact)}
                  className="font-bold text-slate-900 text-base truncate hover:text-indigo-600 cursor-pointer transition-colors"
                  title={contact.name}
                >
                  {contact.name}
                </h3>
              </div>

              {/* Company & Role */}
              {(contact.company || contact.role) && (
                <p className="text-xs text-slate-500 truncate mt-0.5 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span>
                    {contact.role ? `${contact.role}` : ''}
                    {contact.role && contact.company ? ' em ' : ''}
                    {contact.company ? `${contact.company}` : ''}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Favorite Button */}
          <button
            id={`btn-favorite-${contact.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(contact.id);
            }}
            className="p-1.5 text-slate-300 hover:text-amber-400 rounded-lg transition-colors cursor-pointer flex-shrink-0"
            title={contact.isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            <Star
              className={`w-5 h-5 ${
                contact.isFavorite ? 'fill-amber-400 text-amber-500' : 'hover:fill-amber-200'
              }`}
            />
          </button>

        </div>

        {/* Category Badge & Address */}
        <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getCategoryBadgeClass(
              contact.category
            )}`}
          >
            {contact.category}
          </span>

          {contact.address && (
            <span className="text-xs text-slate-400 truncate max-w-[180px] flex items-center gap-1">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{contact.address}</span>
            </span>
          )}
        </div>

        {/* Contact Info (Phone & Email) */}
        <div className="mt-4 space-y-1.5 pt-3 border-t border-slate-100 text-xs">
          {contact.phone && (
            <div className="flex items-center justify-between text-slate-700 font-medium">
              <span className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{formattedPhone}</span>
              </span>
              <a
                href={`tel:${contact.phone}`}
                className="text-xs text-indigo-600 hover:underline font-medium"
                title="Ligar para o número"
              >
                Ligar
              </a>
            </div>
          )}

          {contact.email && (
            <div className="flex items-center justify-between text-slate-600 truncate">
              <span className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">{contact.email}</span>
              </span>
              <a
                href={`mailto:${contact.email}`}
                className="text-xs text-indigo-600 hover:underline font-medium flex-shrink-0 ml-2"
                title="Enviar e-mail"
              >
                E-mail
              </a>
            </div>
          )}
        </div>

      </div>

      {/* Card Action Footer Bar */}
      <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        
        {/* WhatsApp Direct Action Button */}
        {contact.phone ? (
          <a
            id={`btn-whatsapp-${contact.id}`}
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100/80 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
            title="Abrir conversa no WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
            <span>WhatsApp</span>
          </a>
        ) : (
          <div></div>
        )}

        {/* Manage Buttons */}
        <div className="flex items-center gap-1">
          <button
            id={`btn-view-${contact.id}`}
            onClick={() => onSelectContact(contact)}
            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-md transition-colors cursor-pointer"
            title="Ver detalhes completos"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            id={`btn-edit-${contact.id}`}
            onClick={() => onEditContact(contact)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-white rounded-md transition-colors cursor-pointer"
            title="Editar contato"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            id={`btn-delete-${contact.id}`}
            onClick={() => onDeleteContact(contact)}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-md transition-colors cursor-pointer"
            title="Excluir contato"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
