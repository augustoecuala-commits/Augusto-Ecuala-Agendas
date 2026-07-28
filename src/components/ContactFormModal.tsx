import React, { useState, useEffect } from 'react';
import { Contact, ContactCategory } from '../types';
import { AVATAR_COLORS, cleanPhone, formatPhoneBR, getRandomAvatarColor } from '../utils/phoneFormatter';
import { X, User, Phone, Mail, Building2, MapPin, Tag, FileText, Star, Check } from 'lucide-react';

interface ContactFormModalProps {
  isOpen: boolean;
  contactToEdit: Contact | null;
  onClose: () => void;
  onSave: (contactData: Partial<Contact>) => void;
  existingCategories: string[];
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({
  isOpen,
  contactToEdit,
  onClose,
  onSave,
  existingCategories,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ContactCategory>('Trabalho');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [address, setAddress] = useState('');
  const [avatarColor, setAvatarColor] = useState('bg-indigo-600 text-white');
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  useEffect(() => {
    if (contactToEdit) {
      setName(contactToEdit.name || '');
      setPhone(contactToEdit.phone || '');
      setEmail(contactToEdit.email || '');
      
      const isKnown = ['Trabalho', 'Família', 'Amigos', 'Clientes', 'Outros'].includes(contactToEdit.category);
      if (!isKnown && contactToEdit.category) {
        setIsCustomCategoryMode(true);
        setCustomCategory(contactToEdit.category);
        setCategory('Outros');
      } else {
        setIsCustomCategoryMode(false);
        setCategory(contactToEdit.category || 'Trabalho');
      }

      setCompany(contactToEdit.company || '');
      setRole(contactToEdit.role || '');
      setAddress(contactToEdit.address || '');
      setAvatarColor(contactToEdit.avatarColor || getRandomAvatarColor());
      setIsFavorite(Boolean(contactToEdit.isFavorite));
      setNotes(contactToEdit.notes || '');
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setCategory('Trabalho');
      setCustomCategory('');
      setIsCustomCategoryMode(false);
      setCompany('');
      setRole('');
      setAddress('');
      setAvatarColor(getRandomAvatarColor());
      setIsFavorite(false);
      setNotes('');
    }
    setErrors({});
  }, [contactToEdit, isOpen]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = formatPhoneBR(raw);
    setPhone(formatted);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; phone?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'O nome do contato é obrigatório.';
    }

    if (!phone.trim()) {
      newErrors.phone = 'O número de telefone é obrigatório.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const finalCategory = isCustomCategoryMode && customCategory.trim()
      ? customCategory.trim()
      : category;

    onSave({
      name: name.trim(),
      phone: cleanPhone(phone),
      email: email.trim(),
      category: finalCategory,
      company: company.trim(),
      role: role.trim(),
      address: address.trim(),
      avatarColor,
      isFavorite,
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div id="modal-contact-form" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <h2 className="text-lg font-bold text-slate-900">
            {contactToEdit ? 'Editar Contato' : 'Adicionar Novo Contato'}
          </h2>
          <button
            id="btn-close-form-modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Avatar Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Cor do Perfil
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATAR_COLORS.map((colorClass) => (
                <button
                  key={colorClass}
                  type="button"
                  onClick={() => setAvatarColor(colorClass)}
                  className={`w-7 h-7 rounded-full ${colorClass} flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                    avatarColor === colorClass ? 'ring-2 ring-indigo-600 ring-offset-2' : ''
                  }`}
                >
                  {avatarColor === colorClass && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nome Completo *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                id="input-form-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ex: Dra. Juliana Santos"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.name
                    ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/50'
                    : 'border-slate-200 focus:ring-indigo-500'
                }`}
              />
            </div>
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          {/* Phone Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Telefone / WhatsApp *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                id="input-form-phone"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="(11) 98765-4321"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                  errors.phone
                    ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/50'
                    : 'border-slate-200 focus:ring-indigo-500'
                }`}
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                id="input-form-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@exemplo.com.br"
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Category Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Categoria / Grupo
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                {!isCustomCategoryMode ? (
                  <select
                    id="select-form-category"
                    value={category}
                    onChange={(e) => {
                      if (e.target.value === 'NovaCategoria') {
                        setIsCustomCategoryMode(true);
                      } else {
                        setCategory(e.target.value);
                      }
                    }}
                    className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Trabalho">Trabalho</option>
                    <option value="Família">Família</option>
                    <option value="Amigos">Amigos</option>
                    <option value="Clientes">Clientes</option>
                    <option value="Outros">Outros</option>
                    {existingCategories
                      .filter((c) => !['Trabalho', 'Família', 'Amigos', 'Clientes', 'Outros'].includes(c))
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    <option value="NovaCategoria">+ Criar Nova Categoria...</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Digite o nome da nova categoria..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                )}
              </div>

              {isCustomCategoryMode && (
                <button
                  type="button"
                  onClick={() => setIsCustomCategoryMode(false)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>

          {/* Company & Role */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Empresa / Org
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  id="input-form-company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Ex: Google"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cargo
              </label>
              <input
                type="text"
                id="input-form-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ex: Engenheira"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Endereço / Cidade
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                id="input-form-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Av. Paulista, 1000 - São Paulo, SP"
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observações
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                id="input-form-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Detalhes adicionais, horário de atendimento, preferências..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white resize-none"
              />
            </div>
          </div>

          {/* Is Favorite Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="checkbox-form-favorite"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
            />
            <label
              htmlFor="checkbox-form-favorite"
              className="text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              Marcar como favorito na base
            </label>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-submit-contact-form"
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-200 transition-colors cursor-pointer"
            >
              {contactToEdit ? 'Salvar Alterações' : 'Cadastrar Contato'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
