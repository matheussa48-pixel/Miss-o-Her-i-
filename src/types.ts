export type MissionStatus = 'DISPONIVEL' | 'EM_ANALISE' | 'CONCLUIDA' | 'RECUSADA';
export type MissionCategory = 'casa' | 'estudos' | 'saude' | 'ajuda' | 'disciplina';
export type MissionFrequency = 'diaria' | 'semanal' | 'unica';
export type ProofType = 'texto' | 'foto' | 'ambos';

export interface HeroResponseSchema {
  tipo_interacao: 'MISSAO' | 'CURSO' | 'JOGO' | 'CONVERSA';
  mensagem_crianca: string;
  detalhes_jogo_ou_curso?: {
    jogo_ativo: 'JOGO_DA_VELHA' | 'QUIZ' | 'BATALHA_NAVAL' | null;
    estado_jogo: string | null;
    curso_modulo: 'INGLES' | 'ESPANHOL' | 'MATEMATICA' | null;
  };
  recompensa: {
    xp_ganho: number;
    moedas_ganhas: number;
    valor_monetario_reais: number;
  };
  feedback_pais: string;
  notificacao_push?: {
    titulo: string;
    corpo: string;
  };
  missao_status?: 'CONCLUIDA' | 'EM_ANDAMENTO' | 'RECUSADA';
  saldo_sugerido_cofre?: string;
}

export interface MissionSubmission {
  id: string;
  date: string;
  childNotes: string;
  imageUrl?: string;
  aiFeedback?: HeroResponseSchema;
  parentApproved: boolean;
  reviewedAt?: string;
  parentNote?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: MissionCategory;
  xpReward: number;
  coinsReward: number;
  moneyReward: number; // in R$
  frequency: MissionFrequency;
  icon: string;
  createdBy: 'Pai' | 'Mãe' | 'Responsável';
  status: MissionStatus;
  proofRequired: ProofType;
  lastSubmission?: MissionSubmission;
  dueTime?: string;
  tags?: string[];
}

export interface HeroAvatar {
  heroType: 'guerreiro' | 'mago' | 'ninja' | 'cibernetico' | 'cosmico' | 'natureza';
  costumeColor: string;
  capeColor: string;
  emblem: string;
  maskType: string;
}

export interface HeroProfile {
  id: string;
  name: string;
  heroCodename: string;
  avatar: HeroAvatar;
  xp: number;
  level: number;
  rankTitle: string;
  heroCoins: number;
  vaultBalance: number; // In R$
  totalEarnedAllTime: number; // In R$
  streakDays: number;
  completedMissionsCount: number;
  badges: string[];
}

export interface SavingsGoal {
  id: string;
  title: string;
  category: string;
  targetAmount: number;
  currentAmount: number;
  icon: string;
  completed: boolean;
  createdAt: string;
  notes?: string;
}

export interface VaultTransaction {
  id: string;
  date: string;
  type: 'credito_missao' | 'saque_mesada' | 'alocacao_meta' | 'bonus_pais';
  amount: number;
  description: string;
  missionId?: string;
  balanceAfter: number;
}

export interface ChatMessage {
  id: string;
  sender: 'crianca' | 'heroi_guia' | 'sistema';
  text: string;
  timestamp: string;
  structuredData?: HeroResponseSchema;
  missionId?: string;
  imageUrl?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  password?: string;
  parentName: string;
  parentRole: 'Mãe' | 'Pai' | 'Responsável';
  parentPin: string;
  createdAt: string;
  profile: HeroProfile;
  missions: Mission[];
  goals: SavingsGoal[];
  transactions: VaultTransaction[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  unlocked: boolean;
  requiredCount?: number;
}
