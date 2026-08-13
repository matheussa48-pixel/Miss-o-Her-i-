import { HeroProfile, Mission, SavingsGoal, VaultTransaction, Badge } from '../types';

export const HERO_RANKS = [
  { level: 1, title: 'Recruta Mirim', minXp: 0, maxXp: 100, badgeIcon: 'Shield' },
  { level: 2, title: 'Herói Aprendiz', minXp: 100, maxXp: 250, badgeIcon: 'Sparkles' },
  { level: 3, title: 'Guardião da Casa', minXp: 250, maxXp: 500, badgeIcon: 'Star' },
  { level: 4, title: 'Defensor Supremo', minXp: 500, maxXp: 850, badgeIcon: 'Zap' },
  { level: 5, title: 'Capitão Herói', minXp: 850, maxXp: 1300, badgeIcon: 'Flame' },
  { level: 6, title: 'Lenda dos Heróis', minXp: 1300, maxXp: 2000, badgeIcon: 'Crown' },
];

export const INITIAL_HERO_PROFILE: HeroProfile = {
  id: 'hero-new',
  name: 'Herói',
  heroCodename: 'Super Campeão',
  avatar: {
    heroType: 'cosmico',
    costumeColor: '#2563eb',
    capeColor: '#dc2626',
    emblem: '⚡',
    maskType: 'visor',
  },
  xp: 0,
  level: 1,
  rankTitle: 'Recruta Mirim',
  heroCoins: 0,
  vaultBalance: 0.0,
  totalEarnedAllTime: 0.0,
  streakDays: 0,
  completedMissionsCount: 0,
  badges: [],
};

// Clean zero defaults: No fake/mock data!
export const INITIAL_MISSIONS: Mission[] = [];
export const INITIAL_GOALS: SavingsGoal[] = [];
export const INITIAL_TRANSACTIONS: VaultTransaction[] = [];

// Suggested starter templates for parents (optional 1-click addition in parent panel)
export const SUGGESTED_MISSION_TEMPLATES: Array<Omit<Mission, 'id' | 'status'>> = [
  {
    title: 'Arrumar a cama e organizar o quarto',
    description: 'Esticar o lençol, ajeitar os travesseiros e guardar roupas espalhadas.',
    category: 'casa',
    xpReward: 35,
    coinsReward: 8,
    moneyReward: 2.0,
    frequency: 'diaria',
    icon: 'BedDouble',
    createdBy: 'Mãe',
    proofRequired: 'foto',
    tags: ['Quarto', 'Organização'],
  },
  {
    title: 'Fazer o dever de casa com dedicação',
    description: 'Resolver todos os exercícios escolares com capricho e tirar dúvidas.',
    category: 'estudos',
    xpReward: 50,
    coinsReward: 12,
    moneyReward: 3.0,
    frequency: 'diaria',
    icon: 'BookOpen',
    createdBy: 'Pai',
    proofRequired: 'foto',
    tags: ['Escola', 'Foco'],
  },
  {
    title: 'Ajudar a lavar a louça ou organizar a mesa',
    description: 'Ajudar na cozinha após as refeições em família.',
    category: 'casa',
    xpReward: 40,
    coinsReward: 10,
    moneyReward: 2.5,
    frequency: 'diaria',
    icon: 'Utensils',
    createdBy: 'Mãe',
    proofRequired: 'texto',
    tags: ['Cozinha', 'Colaboração'],
  },
  {
    title: 'Ler 15 minutos de um livro',
    description: 'Momento de leitura focada e tranquila sem celular por perto.',
    category: 'estudos',
    xpReward: 45,
    coinsReward: 10,
    moneyReward: 2.0,
    frequency: 'diaria',
    icon: 'GraduationCap',
    createdBy: 'Pai',
    proofRequired: 'texto',
    tags: ['Leitura', 'Conhecimento'],
  },
];

export const ALL_BADGES: Badge[] = [
  {
    id: 'badge-1',
    title: 'Primeiro Voo',
    description: 'Conclua a primeira missão com sucesso.',
    icon: 'Rocket',
    category: 'Início',
    unlocked: false,
  },
  {
    id: 'badge-2',
    title: 'Guardião da Casa',
    description: 'Conclua 5 missões de organização da casa.',
    icon: 'Home',
    category: 'Organização',
    unlocked: false,
  },
  {
    id: 'badge-3',
    title: 'Mestre Poupador',
    description: 'Acumule mais de R$ 20,00 no Cofre de Herói.',
    icon: 'PiggyBank',
    category: 'Finanças',
    unlocked: false,
  },
  {
    id: 'badge-4',
    title: 'Chama da Constância',
    description: 'Mantenha 3 dias consecutivos de missões cumpridas.',
    icon: 'Flame',
    category: 'Foco',
    unlocked: false,
  },
  {
    id: 'badge-5',
    title: 'Super Cérebro',
    description: 'Conclua 5 missões de estudos e dever de casa.',
    icon: 'Brain',
    category: 'Estudos',
    unlocked: false,
  },
  {
    id: 'badge-6',
    title: 'Capitão da Solidariedade',
    description: 'Ajude a família em tarefas de colaboração.',
    icon: 'Heart',
    category: 'Solidariedade',
    unlocked: false,
  },
];
