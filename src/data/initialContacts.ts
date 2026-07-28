import { Contact } from '../types';

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'cnt-1',
    name: 'Dra. Ana Paula Silva',
    phone: '11987654321',
    email: 'ana.silva@clinicaexemplo.com.br',
    category: 'Trabalho',
    company: 'Hospital Central',
    role: 'Cardiologista',
    address: 'Av. Paulista, 1000 - São Paulo, SP',
    avatarColor: 'bg-indigo-600 text-white',
    isFavorite: true,
    notes: 'Médica da família. Disponível para consultas de emergência.',
    interactionLogs: [
      {
        id: 'log-1',
        date: '2026-07-10T14:30:00Z',
        note: 'Consulta de rotina agendada para próximo mês.'
      }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-07-10T14:30:00Z'
  },
  {
    id: 'cnt-2',
    name: 'Carlos Eduardo Oliveira',
    phone: '21976543210',
    email: 'carlos.eduardo@techsolutions.com',
    category: 'Clientes',
    company: 'Tech Solutions',
    role: 'Diretor de TI',
    address: 'Rua das Flores, 450 - Rio de Janeiro, RJ',
    avatarColor: 'bg-emerald-600 text-white',
    isFavorite: true,
    notes: 'Cliente VIP do projeto de transformação digital.',
    interactionLogs: [
      {
        id: 'log-2',
        date: '2026-07-20T09:15:00Z',
        note: 'Aprovação do orçamento do contrato renovado.'
      }
    ],
    createdAt: '2026-02-01T11:20:00Z',
    updatedAt: '2026-07-20T09:15:00Z'
  },
  {
    id: 'cnt-3',
    name: 'Mariana e Pedro Santos',
    phone: '31988887777',
    email: 'mariana.santos@email.com',
    category: 'Família',
    company: '',
    role: 'Primos',
    address: 'Belo Horizonte, MG',
    avatarColor: 'bg-rose-600 text-white',
    isFavorite: true,
    notes: 'Aniversário da Mariana em 15 de Outubro.',
    interactionLogs: [],
    createdAt: '2026-01-05T08:00:00Z',
    updatedAt: '2026-01-05T08:00:00Z'
  },
  {
    id: 'cnt-4',
    name: 'Lucas Mendes',
    phone: '11999990000',
    email: 'lucas.mendes@designstudio.io',
    category: 'Amigos',
    company: 'Design Studio',
    role: 'UI/UX Designer',
    address: 'São Paulo, SP',
    avatarColor: 'bg-purple-600 text-white',
    isFavorite: false,
    notes: 'Colega da faculdade de design.',
    interactionLogs: [],
    createdAt: '2026-03-12T16:45:00Z',
    updatedAt: '2026-03-12T16:45:00Z'
  },
  {
    id: 'cnt-5',
    name: 'Roberto Souza (Contador)',
    phone: '41991234567',
    email: 'contato@souzacontabilidade.com.br',
    category: 'Trabalho',
    company: 'Souza Contabilidade',
    role: 'Contador Responsável',
    address: 'Curitiba, PR',
    avatarColor: 'bg-amber-600 text-white',
    isFavorite: false,
    notes: 'Enviar notas fiscais no início de cada mês.',
    interactionLogs: [
      {
        id: 'log-3',
        date: '2026-07-01T10:00:00Z',
        note: 'Envio dos relatórios fiscais do trimestre.'
      }
    ],
    createdAt: '2026-04-18T13:10:00Z',
    updatedAt: '2026-07-01T10:00:00Z'
  },
  {
    id: 'cnt-6',
    name: 'Fernanda Lima',
    phone: '51984445555',
    email: 'fer.lima@inova.com.br',
    category: 'Clientes',
    company: 'Inova Marketing',
    role: 'Gerente de Produto',
    address: 'Porto Alegre, RS',
    avatarColor: 'bg-teal-600 text-white',
    isFavorite: false,
    notes: 'Interessada na nova linha de consultoria.',
    interactionLogs: [],
    createdAt: '2026-05-22T11:00:00Z',
    updatedAt: '2026-05-22T11:00:00Z'
  }
];
