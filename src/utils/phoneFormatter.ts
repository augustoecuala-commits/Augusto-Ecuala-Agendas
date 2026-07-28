/**
 * Helper utilities for phone formatting and WhatsApp integration.
 */

export function cleanPhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function formatPhoneBR(phone: string): string {
  const digits = cleanPhone(phone);
  if (!digits) return phone;

  if (digits.length === 11) {
    // Mobile: (11) 98765-4321
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  } else if (digits.length === 10) {
    // Landline: (11) 3456-7890
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  } else if (digits.length === 13 && digits.startsWith('55')) {
    // Country code included: +55 (11) 98765-4321
    return `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }

  return phone;
}

export function getWhatsAppUrl(phone: string, text = 'Olá!'): string {
  const digits = cleanPhone(phone);
  if (!digits) return '#';
  
  // Add Brazil country code 55 if length is 10 or 11 digits and doesn't start with 55
  let fullNumber = digits;
  if ((digits.length === 10 || digits.length === 11) && !digits.startsWith('55')) {
    fullNumber = `55${digits}`;
  }

  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${fullNumber}?text=${encodedText}`;
}

export const AVATAR_COLORS = [
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-purple-600 text-white',
  'bg-amber-600 text-white',
  'bg-rose-600 text-white',
  'bg-indigo-600 text-white',
  'bg-teal-600 text-white',
  'bg-violet-600 text-white',
];

export function getRandomAvatarColor(): string {
  const index = Math.floor(Math.random() * AVATAR_COLORS.length);
  return AVATAR_COLORS[index];
}

export function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
