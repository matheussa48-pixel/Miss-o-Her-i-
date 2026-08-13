import React, { useState, useEffect } from 'react';
import {
  HeroProfile,
  Mission,
  SavingsGoal,
  VaultTransaction,
  HeroResponseSchema,
  UserAccount,
} from './types';
import {
  INITIAL_HERO_PROFILE,
  INITIAL_MISSIONS,
  INITIAL_GOALS,
  INITIAL_TRANSACTIONS,
  HERO_RANKS,
} from './data/initialData';
import { Header } from './components/Header';
import { HeroAvatarDisplay } from './components/HeroAvatarDisplay';
import { MissionCard } from './components/MissionCard';
import { SubmitMissionModal } from './components/SubmitMissionModal';
import { HeroGuideChat } from './components/HeroGuideChat';
import { HeroVaultPanel } from './components/HeroVaultPanel';
import { ParentDashboard } from './components/ParentDashboard';
import { BadgesModal } from './components/BadgesModal';
import { ParentPinModal } from './components/ParentPinModal';
import { AuthScreen } from './components/AuthScreen';
import {
  Sparkles,
  Bot,
  PiggyBank,
  Trophy,
  ListTodo,
  Plus,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from './utils/soundEffects';

export default function App() {
  // Accounts state
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('mh_accounts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentAccountId, setCurrentAccountId] = useState<string | null>(() => {
    return localStorage.getItem('mh_current_account_id') || null;
  });

  // Current active account
  const currentAccount = accounts.find((a) => a.id === currentAccountId) || null;

  // Persistence state
  const [profile, setProfile] = useState<HeroProfile>(() => {
    return currentAccount?.profile || INITIAL_HERO_PROFILE;
  });

  const [missions, setMissions] = useState<Mission[]>(() => {
    return currentAccount?.missions || INITIAL_MISSIONS;
  });

  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    return currentAccount?.goals || INITIAL_GOALS;
  });

  const [transactions, setTransactions] = useState<VaultTransaction[]>(() => {
    return currentAccount?.transactions || INITIAL_TRANSACTIONS;
  });

  // Navigation states
  const [activeView, setActiveView] = useState<'crianca' | 'pais'>('crianca');
  const [activeChildTab, setActiveChildTab] = useState<'missoes' | 'chat' | 'cofre'>('missoes');

  // Modals state
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [levelUpToast, setLevelUpToast] = useState<{ level: number; title: string } | null>(null);

  // Sync active account data on account switch
  useEffect(() => {
    if (currentAccount) {
      setProfile(currentAccount.profile);
      setMissions(currentAccount.missions);
      setGoals(currentAccount.goals);
      setTransactions(currentAccount.transactions);
      setActiveView('crianca');
      setActiveChildTab('missoes');
    }
  }, [currentAccountId]);

  // Sync accounts to localStorage whenever accounts, profile, missions, goals, transactions change
  useEffect(() => {
    localStorage.setItem('mh_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (currentAccountId) {
      localStorage.setItem('mh_current_account_id', currentAccountId);
      // Update account in accounts array
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === currentAccountId
            ? {
                ...acc,
                profile,
                missions,
                goals,
                transactions,
              }
            : acc
        )
      );
    } else {
      localStorage.removeItem('mh_current_account_id');
    }
  }, [profile, missions, goals, transactions, currentAccountId]);

  // Handle Login
  const handleLogin = (account: UserAccount) => {
    setCurrentAccountId(account.id);
    setProfile(account.profile);
    setMissions(account.missions);
    setGoals(account.goals);
    setTransactions(account.transactions);
  };

  // Handle Register
  const handleRegister = (newAccount: UserAccount) => {
    setAccounts((prev) => [newAccount, ...prev.filter((a) => a.id !== newAccount.id)]);
    setCurrentAccountId(newAccount.id);
    setProfile(newAccount.profile);
    setMissions(newAccount.missions);
    setGoals(newAccount.goals);
    setTransactions(newAccount.transactions);
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentAccountId(null);
    setActiveView('crianca');
  };

  // Level Up Check Helper
  const checkLevelUp = (newXp: number, currentProfile: HeroProfile) => {
    const nextRank = HERO_RANKS.slice().reverse().find((r) => newXp >= r.minXp);
    if (nextRank && nextRank.level > currentProfile.level) {
      soundManager.playLevelUp();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#ffd700', '#ff4500', '#00e5ff', '#76ff03'],
      });
      setLevelUpToast({ level: nextRank.level, title: nextRank.title });
      setTimeout(() => setLevelUpToast(null), 5000);
      return {
        level: nextRank.level,
        rankTitle: nextRank.title,
      };
    }
    return null;
  };

  // Switch View with PIN Guard for Parents
  const handleSwitchView = (view: 'crianca' | 'pais') => {
    soundManager.playPop();
    if (view === 'pais') {
      setIsPinModalOpen(true);
    } else {
      setActiveView('crianca');
    }
  };

  // Handler: Child submits mission via Modal
  const handleSubmitMissionSuccess = (
    missionId: string,
    result: HeroResponseSchema,
    imageUrl?: string,
    childNotes?: string
  ) => {
    const targetMission = missions.find((m) => m.id === missionId);
    if (!targetMission) return;

    const isDone = result.missao_status === 'CONCLUIDA';
    const moneyEarned = result.recompensa.valor_monetario_reais;
    const xpEarned = result.recompensa.xp_ganho;
    const coinsEarned = result.recompensa.moedas_ganhas;

    // Update Missions list
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === missionId) {
          return {
            ...m,
            status: isDone ? 'CONCLUIDA' : 'EM_ANALISE',
            lastSubmission: {
              id: `sub-${Date.now()}`,
              date: 'Hoje',
              childNotes: childNotes || 'Missão realizada!',
              imageUrl,
              aiFeedback: result,
              parentApproved: isDone,
              reviewedAt: isDone ? 'Agora (IA Herói Guia)' : undefined,
            },
          };
        }
        return m;
      })
    );

    if (isDone && moneyEarned > 0) {
      // Update profile
      setProfile((prev) => {
        const newXp = prev.xp + xpEarned;
        const newCoins = prev.heroCoins + coinsEarned;
        const newBalance = prev.vaultBalance + moneyEarned;
        const newTotalEarned = prev.totalEarnedAllTime + moneyEarned;
        const levelData = checkLevelUp(newXp, prev);

        return {
          ...prev,
          xp: newXp,
          heroCoins: newCoins,
          vaultBalance: newBalance,
          totalEarnedAllTime: newTotalEarned,
          completedMissionsCount: prev.completedMissionsCount + 1,
          level: levelData ? levelData.level : prev.level,
          rankTitle: levelData ? levelData.rankTitle : prev.rankTitle,
        };
      });

      // Add to transactions ledger
      const newTx: VaultTransaction = {
        id: `tx-${Date.now()}`,
        date: 'Hoje, agora',
        type: 'credito_missao',
        amount: moneyEarned,
        description: `Missão: ${targetMission.title}`,
        balanceAfter: profile.vaultBalance + moneyEarned,
        missionId,
      };

      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  // Handler: Child completes mission from live chat
  const handleMissionCompletedFromChat = (
    reward: HeroResponseSchema['recompensa'],
    message: string,
    missionTitle?: string
  ) => {
    if (reward.valor_monetario_reais <= 0) return;

    setProfile((prev) => {
      const newXp = prev.xp + reward.xp_ganho;
      const newCoins = prev.heroCoins + reward.moedas_ganhas;
      const newBalance = prev.vaultBalance + reward.valor_monetario_reais;
      const newTotalEarned = prev.totalEarnedAllTime + reward.valor_monetario_reais;
      const levelData = checkLevelUp(newXp, prev);

      return {
        ...prev,
        xp: newXp,
        heroCoins: newCoins,
        vaultBalance: newBalance,
        totalEarnedAllTime: newTotalEarned,
        completedMissionsCount: prev.completedMissionsCount + 1,
        level: levelData ? levelData.level : prev.level,
        rankTitle: levelData ? levelData.rankTitle : prev.rankTitle,
      };
    });

    const newTx: VaultTransaction = {
      id: `tx-${Date.now()}`,
      date: 'Hoje, agora',
      type: 'credito_missao',
      amount: reward.valor_monetario_reais,
      description: `Missão via Herói Guia: ${missionTitle ? missionTitle.slice(0, 35) : 'Tarefa de Herói'}`,
      balanceAfter: profile.vaultBalance + reward.valor_monetario_reais,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // Parent Action: Approve Mission
  const handleApproveMission = (missionId: string, customMoney?: number) => {
    const m = missions.find((item) => item.id === missionId);
    if (!m) return;

    const money = customMoney !== undefined ? customMoney : m.moneyReward;

    setMissions((prev) =>
      prev.map((item) =>
        item.id === missionId
          ? {
              ...item,
              status: 'CONCLUIDA',
              lastSubmission: item.lastSubmission
                ? { ...item.lastSubmission, parentApproved: true, reviewedAt: 'Aprovado pelos Pais' }
                : undefined,
            }
          : item
      )
    );

    setProfile((prev) => {
      const newXp = prev.xp + m.xpReward;
      const newCoins = prev.heroCoins + m.coinsReward;
      const newBalance = prev.vaultBalance + money;
      const newTotalEarned = prev.totalEarnedAllTime + money;
      const levelData = checkLevelUp(newXp, prev);

      return {
        ...prev,
        xp: newXp,
        heroCoins: newCoins,
        vaultBalance: newBalance,
        totalEarnedAllTime: newTotalEarned,
        completedMissionsCount: prev.completedMissionsCount + 1,
        level: levelData ? levelData.level : prev.level,
        rankTitle: levelData ? levelData.rankTitle : prev.rankTitle,
      };
    });

    const newTx: VaultTransaction = {
      id: `tx-${Date.now()}`,
      date: 'Hoje, agora',
      type: 'credito_missao',
      amount: money,
      description: `Aprovação dos Pais: ${m.title}`,
      balanceAfter: profile.vaultBalance + money,
      missionId,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // Parent Action: Reject / Request Redo
  const handleRejectMission = (missionId: string, reason: string) => {
    setMissions((prev) =>
      prev.map((item) =>
        item.id === missionId
          ? {
              ...item,
              status: 'RECUSADA',
              lastSubmission: item.lastSubmission
                ? { ...item.lastSubmission, parentNote: reason, parentApproved: false }
                : undefined,
            }
          : item
      )
    );
  };

  // Parent Action: Create Mission
  const handleCreateMission = (newMission: Omit<Mission, 'id' | 'status'>) => {
    const created: Mission = {
      ...newMission,
      id: `missao-${Date.now()}`,
      status: 'DISPONIVEL',
    };
    setMissions((prev) => [created, ...prev]);
  };

  // Parent Action: Delete Mission
  const handleDeleteMission = (missionId: string) => {
    setMissions((prev) => prev.filter((m) => m.id !== missionId));
  };

  // Parent Action: Register cash/Pix allowance payout
  const handleRegisterPayout = (amount: number, note: string) => {
    const safeAmount = Math.min(amount, profile.vaultBalance);
    const newBalance = Math.max(0, profile.vaultBalance - safeAmount);

    setProfile((prev) => ({
      ...prev,
      vaultBalance: newBalance,
    }));

    const newTx: VaultTransaction = {
      id: `tx-${Date.now()}`,
      date: 'Hoje, agora',
      type: 'saque_mesada',
      amount: -safeAmount,
      description: `Resgate de Mesada: ${note}`,
      balanceAfter: newBalance,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // Parent Action: Give bonus
  const handleBonusCredit = (amount: number, reason: string) => {
    const newBalance = profile.vaultBalance + amount;
    const newTotal = profile.totalEarnedAllTime + amount;

    setProfile((prev) => ({
      ...prev,
      vaultBalance: newBalance,
      totalEarnedAllTime: newTotal,
      heroCoins: prev.heroCoins + 20,
    }));

    const newTx: VaultTransaction = {
      id: `tx-${Date.now()}`,
      date: 'Hoje, agora',
      type: 'bonus_pais',
      amount,
      description: `Bônus dos Pais: ${reason}`,
      balanceAfter: newBalance,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // Child Action: Add Savings Goal
  const handleAddGoal = (newGoal: Omit<SavingsGoal, 'id' | 'createdAt' | 'completed'>) => {
    const goal: SavingsGoal = {
      ...newGoal,
      id: `goal-${Date.now()}`,
      createdAt: 'Hoje',
      completed: false,
    };
    setGoals((prev) => [...prev, goal]);
  };

  // Child Action: Allocate funds to a dream
  const handleAllocateToGoal = (goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const newCurrent = g.currentAmount + amount;
          return {
            ...g,
            currentAmount: newCurrent,
            completed: newCurrent >= g.targetAmount,
          };
        }
        return g;
      })
    );
  };

  // If no account is logged in, show AuthScreen (Login/Cadastro)
  if (!currentAccount) {
    return (
      <AuthScreen
        savedAccounts={accounts}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  const pendingApprovalsCount = missions.filter((m) => m.status === 'EM_ANALISE').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Level Up Banner Toast */}
      {levelUpToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 text-white px-6 py-3 rounded-2xl shadow-2xl font-black flex items-center gap-3 border border-blue-400/50 animate-bounce">
          <Trophy className="w-6 h-6 text-amber-400" />
          <div>
            <span className="text-xs uppercase tracking-wider block text-blue-200">SUPER LEVEL UP!</span>
            <span className="text-base">
              Você subiu para o Nível {levelUpToast.level}: {levelUpToast.title}!
            </span>
          </div>
        </div>
      )}

      {/* Main App Header */}
      <Header
        profile={profile}
        parentName={currentAccount.parentName}
        activeView={activeView}
        onSwitchView={handleSwitchView}
        onOpenBadges={() => setIsBadgesOpen(true)}
        onLogout={handleLogout}
        pendingApprovalsCount={pendingApprovalsCount}
      />

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        {activeView === 'crianca' ? (
          /* ============================================================
             QUARTEL DO HERÓI (VISÃO DA CRIANÇA)
             ============================================================ */
          <div className="space-y-6">
            {/* Hero Profile Banner Card */}
            <HeroAvatarDisplay
              profile={profile}
              onUpdateAvatar={(newAvatar) => {
                setProfile((prev) => ({ ...prev, avatar: newAvatar }));
              }}
            />

            {/* Child HQ Navigation Tabs */}
            <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-slate-800 shadow-sm gap-2">
              <button
                onClick={() => {
                  soundManager.playPop();
                  setActiveChildTab('missoes');
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeChildTab === 'missoes'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ListTodo className="w-4 h-4" />
                <span>Missões do Dia ({missions.filter((m) => m.status === 'DISPONIVEL').length})</span>
              </button>

              <button
                onClick={() => {
                  soundManager.playPop();
                  setActiveChildTab('chat');
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeChildTab === 'chat'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>Falar com Herói Guia (IA)</span>
              </button>

              <button
                onClick={() => {
                  soundManager.playPop();
                  setActiveChildTab('cofre');
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeChildTab === 'cofre'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <PiggyBank className="w-4 h-4" />
                <span>Cofre & Meus Sonhos</span>
              </button>
            </div>

            {/* Child Tab 1: Missões Grid */}
            {activeChildTab === 'missoes' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-black text-white flex items-center gap-2">
                      <span>Missões Cadastradas</span>
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    </h3>
                    <p className="text-xs text-slate-400">
                      Cumpra as tarefas para encher seu cofre e subir de rank!
                    </p>
                  </div>

                  <div className="text-xs font-bold text-slate-400 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 self-start">
                    {missions.filter((m) => m.status === 'CONCLUIDA').length} de {missions.length} concluídas
                  </div>
                </div>

                {missions.length === 0 ? (
                  <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10 text-center space-y-4">
                    <div className="w-16 h-16 rounded-3xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto animate-pulse">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black text-white">
                        Nenhuma missão ativa no momento!
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                        Seus pais podem cadastrar tarefas diárias no <strong>Painel dos Pais</strong> ou você pode conversar com o <strong>Herói Guia</strong> no chat para praticar desafios educativos!
                      </p>
                    </div>
                    <div className="pt-2 flex justify-center gap-3">
                      <button
                        onClick={() => {
                          soundManager.playPop();
                          setActiveChildTab('chat');
                        }}
                        className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
                      >
                        <Bot className="w-4 h-4" />
                        <span>Conversar com Herói Guia</span>
                      </button>
                      <button
                        onClick={() => handleSwitchView('pais')}
                        className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs flex items-center gap-2 border border-slate-700 cursor-pointer"
                      >
                        <span>Painel dos Pais (Cadastrar Missão)</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {missions.map((mission) => (
                      <MissionCard
                        key={mission.id}
                        mission={mission}
                        onOpenSubmitModal={(m) => setSelectedMission(m)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Child Tab 2: Live AI Hero Guide Chatbot */}
            {activeChildTab === 'chat' && (
              <HeroGuideChat
                profile={profile}
                activeMissions={missions}
                onMissionCompletedFromChat={handleMissionCompletedFromChat}
              />
            )}

            {/* Child Tab 3: Cofre de Herói & Savings Dreams */}
            {activeChildTab === 'cofre' && (
              <HeroVaultPanel
                profile={profile}
                goals={goals}
                transactions={transactions}
                onAddGoal={handleAddGoal}
                onAllocateToGoal={handleAllocateToGoal}
              />
            )}
          </div>
        ) : (
          /* ============================================================
             CENTRO DE COMANDO DOS PAIS (PAINEL DOS PAIS)
             ============================================================ */
          <ParentDashboard
            missions={missions}
            profile={profile}
            transactions={transactions}
            onApproveMission={handleApproveMission}
            onRejectMission={handleRejectMission}
            onCreateMission={handleCreateMission}
            onDeleteMission={handleDeleteMission}
            onRegisterPayout={handleRegisterPayout}
            onBonusCredit={handleBonusCredit}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p className="font-semibold">
          ⚡ <strong>Missão Herói</strong> — Gamificação infantil com inteligência artificial, transparência monetária e supervisão parental.
        </p>
      </footer>

      {/* Modal Enviar Prova de Missão */}
      <SubmitMissionModal
        mission={selectedMission}
        childName={profile.name}
        onClose={() => setSelectedMission(null)}
        onSubmitSuccess={handleSubmitMissionSuccess}
      />

      {/* Modal Sala de Troféus / Conquistas */}
      <BadgesModal
        profile={profile}
        isOpen={isBadgesOpen}
        onClose={() => setIsBadgesOpen(false)}
      />

      {/* Modal PIN Parental */}
      <ParentPinModal
        isOpen={isPinModalOpen}
        expectedPin={currentAccount.parentPin || '1234'}
        onSuccess={() => {
          setIsPinModalOpen(false);
          setActiveView('pais');
        }}
        onCancel={() => setIsPinModalOpen(false)}
      />
    </div>
  );
}
