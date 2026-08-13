import React, { useState } from 'react';
import { UserAccount, HeroAvatar, HeroProfile } from '../types';
import {
  Shield,
  Sparkles,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  KeyRound,
  Zap,
  Star,
  Flame,
  Rocket,
  ShieldCheck,
  CheckCircle2,
  Dice5,
  ArrowRight,
  HeartHandshake,
  Bot,
  PiggyBank,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';

interface AuthScreenProps {
  savedAccounts: UserAccount[];
  onLogin: (account: UserAccount) => void;
  onRegister: (newAccount: UserAccount) => void;
}

const HERO_CODENAMES_SUGGESTIONS = [
  'Super Relâmpago',
  'Guardião da Estrela',
  'Capitão Faísca',
  'Defensora Galáctica',
  'Cavaleiro Solar',
  'Mestre dos Ventos',
  'Sentinela Cósmico',
  'Princesa Guardiã',
  'Falcão Dourado',
  'Super Campeão',
  'Velocista Quântico',
  'Maga da Luz',
];

const HERO_TYPES: Array<{
  id: HeroAvatar['heroType'];
  name: string;
  emoji: string;
  desc: string;
}> = [
  { id: 'cosmico', name: 'Cósmico', emoji: '🌌', desc: 'Poderes das estrelas e galáxias' },
  { id: 'cibernetico', name: 'Robótico', emoji: '🤖', desc: 'Alta tecnologia e inteligência' },
  { id: 'guerreiro', name: 'Guerreiro', emoji: '⚔️', desc: 'Coragem, força e honra' },
  { id: 'mago', name: 'Mago', emoji: '🔮', desc: 'Sabedoria e magias incríveis' },
  { id: 'ninja', name: 'Ninja', emoji: '🥷', desc: 'Agilidade, disciplina e foco' },
  { id: 'natureza', name: 'Natureza', emoji: '🌿', desc: 'Protetor dos animais e da Terra' },
];

const SUIT_COLORS = [
  { label: 'Azul Elétrico', hex: '#2563eb' },
  { label: 'Vermelho Fogo', hex: '#dc2626' },
  { label: 'Verde Esmeralda', hex: '#059669' },
  { label: 'Roxo Místico', hex: '#7c3aed' },
  { label: 'Dourado Herói', hex: '#d97706' },
  { label: 'Rosa Cósmico', hex: '#db2777' },
];

const EMBLEMS = ['⚡', '⭐', '🛡️', '🔥', '💎', '🚀', '🌟', '🐾'];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  savedAccounts,
  onLogin,
  onRegister,
}) => {
  const [tab, setTab] = useState<'login' | 'cadastro'>('cadastro');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Registration form state
  const [parentName, setParentName] = useState('');
  const [parentRole, setParentRole] = useState<'Mãe' | 'Pai' | 'Responsável'>('Mãe');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [showParentPassword, setShowParentPassword] = useState(false);
  const [parentPin, setParentPin] = useState('1234');

  // Child & Hero state
  const [childName, setChildName] = useState('');
  const [heroCodename, setHeroCodename] = useState('Super Campeão');
  const [heroType, setHeroType] = useState<HeroAvatar['heroType']>('cosmico');
  const [costumeColor, setCostumeColor] = useState('#2563eb');
  const [capeColor, setCapeColor] = useState('#dc2626');
  const [emblem, setEmblem] = useState('⚡');
  const [registerError, setRegisterError] = useState('');

  const handleRandomCodename = () => {
    soundManager.playPop();
    const randomIndex = Math.floor(Math.random() * HERO_CODENAMES_SUGGESTIONS.length);
    setHeroCodename(HERO_CODENAMES_SUGGESTIONS[randomIndex]);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const trimmedEmail = loginEmail.trim().toLowerCase();
    const trimmedPass = loginPassword.trim();

    if (!trimmedEmail) {
      setLoginError('Por favor, informe seu e-mail cadastrado.');
      return;
    }

    const found = savedAccounts.find(
      (acc) => acc.email.toLowerCase() === trimmedEmail
    );

    if (!found) {
      setLoginError('Nenhuma conta encontrada com este e-mail. Crie uma nova conta ao lado!');
      return;
    }

    if (found.password && found.password !== trimmedPass) {
      setLoginError('Senha incorreta. Verifique e tente novamente.');
      return;
    }

    soundManager.playMissionComplete();
    onLogin(found);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');

    const trimmedParentName = parentName.trim();
    const trimmedEmail = parentEmail.trim().toLowerCase();
    const trimmedPass = parentPassword.trim();
    const trimmedChildName = childName.trim();
    const trimmedCodename = heroCodename.trim() || 'Super Campeão';
    const trimmedPin = parentPin.trim() || '1234';

    if (!trimmedParentName || !trimmedEmail || !trimmedPass || !trimmedChildName) {
      setRegisterError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (trimmedPass.length < 4) {
      setRegisterError('A senha deve conter pelo menos 4 caracteres.');
      return;
    }

    if (trimmedPin.length !== 4 || isNaN(Number(trimmedPin))) {
      setRegisterError('O PIN Parental deve ter exatamente 4 dígitos numéricos.');
      return;
    }

    // Check if email already registered
    const existing = savedAccounts.find(
      (acc) => acc.email.toLowerCase() === trimmedEmail
    );
    if (existing) {
      setRegisterError('Já existe uma conta com este e-mail. Faça login ou utilize outro e-mail.');
      return;
    }

    const newProfile: HeroProfile = {
      id: `hero-${Date.now()}`,
      name: trimmedChildName,
      heroCodename: trimmedCodename,
      avatar: {
        heroType,
        costumeColor,
        capeColor,
        emblem,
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

    const newAccount: UserAccount = {
      id: `acc-${Date.now()}`,
      email: trimmedEmail,
      password: trimmedPass,
      parentName: trimmedParentName,
      parentRole,
      parentPin: trimmedPin,
      createdAt: new Date().toISOString(),
      profile: newProfile,
      missions: [], // Fresh and clean, zero fake data!
      goals: [], // Fresh and clean!
      transactions: [], // Fresh and clean!
    };

    soundManager.playLevelUp();
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899'],
    });

    onRegister(newAccount);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden selection:bg-blue-500 selection:text-white">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 p-0.5 shadow-xl shadow-blue-500/20 mb-1 animate-pulse">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            <span>Missão Herói</span>
            <Sparkles className="w-6 h-6 text-amber-400" />
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Plataforma de gamificação infantil com inteligência artificial, cofre transparente e controle parental.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 backdrop-blur-xl shadow-xl max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              soundManager.playPop();
              setTab('cadastro');
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
              tab === 'cadastro'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Criar Nova Conta</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playPop();
              setTab('login');
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
              tab === 'login'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4 text-blue-400" />
            <span>Entrar</span>
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-slate-900/95 border border-slate-800/90 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl">
          {tab === 'login' ? (
            /* ============================================================
               TELA DE LOGIN
               ============================================================ */
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <span>Acessar Quartel do Herói</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Digite seu e-mail e senha cadastrados para continuar.
                </p>
              </div>

              {/* Saved accounts in browser for 1-click login */}
              {savedAccounts.length > 0 && (
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    Contas Salvas neste Dispositivo:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {savedAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          soundManager.playPop();
                          onLogin(acc);
                        }}
                        className="p-3 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/50 rounded-xl text-left transition-all flex items-center gap-3 cursor-pointer group"
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 shadow-md border"
                          style={{
                            backgroundColor: acc.profile.avatar.costumeColor || '#2563eb',
                            borderColor: acc.profile.avatar.capeColor || '#dc2626',
                          }}
                        >
                          <span>{acc.profile.avatar.emblem || '⚡'}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-xs text-white truncate group-hover:text-blue-400 transition-colors">
                            {acc.profile.name} ({acc.profile.heroCodename})
                          </h4>
                          <p className="text-[10px] text-slate-400 truncate">
                            {acc.parentName} • {acc.email}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loginError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3.5 rounded-xl text-xs font-bold">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    E-mail do Responsável:
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="exemplo@email.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Senha:
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Sua senha secreta"
                      className="w-full pl-10 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="text-slate-500 hover:text-slate-300 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm rounded-xl shadow-xl shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Entrar no Quartel</span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-800 text-center">
                <p className="text-xs text-slate-400">
                  Ainda não tem cadastro?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playPop();
                      setTab('cadastro');
                    }}
                    className="text-blue-400 hover:text-blue-300 font-bold underline cursor-pointer"
                  >
                    Criar nova conta de herói
                  </button>
                </p>
              </div>
            </div>
          ) : (
            /* ============================================================
               TELA DE CADASTRO (NOVO USUÁRIO E NOVO HERÓI)
               ============================================================ */
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <span>Criar Nova Família de Heróis</span>
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Cadastre os dados dos pais e crie o avatar do seu super-herói mirim com saldo e missões 100% zerados e limpos.
                </p>
              </div>

              {registerError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3.5 rounded-xl text-xs font-bold">
                  {registerError}
                </div>
              )}

              {/* SEÇÃO 1: DADOS DOS PAIS */}
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-blue-400">
                    1. Dados de Acesso dos Pais / Responsáveis
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Seu Nome ou Família: *
                    </label>
                    <input
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Ex: Mariana, Carlos ou Família Silva"
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Papel Familiar:
                    </label>
                    <select
                      value={parentRole}
                      onChange={(e) => setParentRole(e.target.value as any)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Mãe">Mãe</option>
                      <option value="Pai">Pai</option>
                      <option value="Responsável">Responsável / Tutor</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      E-mail: *
                    </label>
                    <input
                      type="email"
                      required
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="pais@exemplo.com"
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Senha de Acesso: *
                    </label>
                    <div className="relative">
                      <input
                        type={showParentPassword ? 'text' : 'password'}
                        required
                        value={parentPassword}
                        onChange={(e) => setParentPassword(e.target.value)}
                        placeholder="Mínimo 4 caracteres"
                        className="w-full p-2.5 pr-8 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowParentPassword(!showParentPassword)}
                        className="text-slate-500 hover:text-slate-300 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        {showParentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <KeyRound className="w-3 h-3 text-amber-400" />
                      PIN Parental de 4 Dígitos:
                    </label>
                    <span className="text-[10px] text-slate-500">
                      Protege o Painel dos Pais e saques
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={4}
                    required
                    value={parentPin}
                    onChange={(e) => setParentPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="1234"
                    className="w-32 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-black tracking-widest text-center text-amber-400 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* SEÇÃO 2: DADOS DO JOVEM HERÓI (CRIANÇA) */}
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">
                    2. Criação do Super-Herói da Criança
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Nome da Criança: *
                    </label>
                    <input
                      type="text"
                      required
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="Ex: Arthur, Helena, Pedro..."
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Codinome de Super-Herói:
                      </label>
                      <button
                        type="button"
                        onClick={handleRandomCodename}
                        className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Dice5 className="w-3 h-3" /> Gerar Aleatório
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={heroCodename}
                      onChange={(e) => setHeroCodename(e.target.value)}
                      placeholder="Ex: Super Faísca"
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm font-bold text-amber-400 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Escolha do Arquétipo de Herói */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Escolha a Classe / Arquétipo do Herói:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {HERO_TYPES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          soundManager.playPop();
                          setHeroType(t.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          heroType === t.id
                            ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                            : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-xl">{t.emoji}</span>
                        <div className="min-w-0">
                          <span className="block font-bold text-xs text-white leading-tight">
                            {t.name}
                          </span>
                          <span className="block text-[9px] text-slate-400 truncate">
                            {t.desc}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cores e Emblema */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Cor do Uniforme:
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {SUIT_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => {
                            soundManager.playPop();
                            setCostumeColor(c.hex);
                          }}
                          className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                            costumeColor === c.hex
                              ? 'scale-125 border-white shadow-lg'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Emblema no Peito:
                    </label>
                    <div className="flex gap-1.5 flex-wrap">
                      {EMBLEMS.map((emb) => (
                        <button
                          key={emb}
                          type="button"
                          onClick={() => {
                            soundManager.playPop();
                            setEmblem(emb);
                          }}
                          className={`w-7 h-7 rounded-xl border text-sm flex items-center justify-center transition-all cursor-pointer ${
                            emblem === emb
                              ? 'bg-amber-500/20 border-amber-400 text-white scale-110 shadow-sm'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {emb}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-blue-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Criar Quartel & Iniciar Aventura!</span>
              </button>

              <div className="pt-2 text-center">
                <p className="text-xs text-slate-400">
                  Já possui uma conta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playPop();
                      setTab('login');
                    }}
                    className="text-blue-400 hover:text-blue-300 font-bold underline cursor-pointer"
                  >
                    Fazer Login
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
