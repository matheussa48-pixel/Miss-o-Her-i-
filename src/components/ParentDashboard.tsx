import React, { useState } from 'react';
import { Mission, HeroProfile, VaultTransaction, MissionSubmission } from '../types';
import { SUGGESTED_MISSION_TEMPLATES } from '../data/initialData';
import {
  ShieldCheck,
  Plus,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  DollarSign,
  User,
  Zap,
  Coins,
  Camera,
  FileText,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';

interface ParentDashboardProps {
  missions: Mission[];
  profile: HeroProfile;
  transactions: VaultTransaction[];
  onApproveMission: (missionId: string, customMoney?: number, parentNote?: string) => void;
  onRejectMission: (missionId: string, reason: string) => void;
  onCreateMission: (newMission: Omit<Mission, 'id' | 'status'>) => void;
  onDeleteMission: (missionId: string) => void;
  onRegisterPayout: (amount: number, note: string) => void;
  onBonusCredit: (amount: number, reason: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  missions,
  profile,
  transactions,
  onApproveMission,
  onRejectMission,
  onCreateMission,
  onDeleteMission,
  onRegisterPayout,
  onBonusCredit,
}) => {
  const [activeTab, setActiveTab] = useState<'aprovacoes' | 'missoes' | 'financeiro'>('aprovacoes');

  // New Mission Form State
  const [isCreatingMission, setIsCreatingMission] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Mission['category']>('casa');
  const [newMoney, setNewMoney] = useState('2.00');
  const [newXp, setNewXp] = useState('40');
  const [newCoins, setNewCoins] = useState('10');
  const [newFrequency, setNewFrequency] = useState<Mission['frequency']>('diaria');
  const [newProof, setNewProof] = useState<Mission['proofRequired']>('texto');
  const [newCreator, setNewCreator] = useState<'Pai' | 'Mãe' | 'Responsável'>('Mãe');

  // Payout / Bonus Modal State
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState(profile.vaultBalance.toFixed(2));
  const [payoutNote, setPayoutNote] = useState('Pagamento da mesada em dinheiro/Pix');

  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [bonusAmount, setBonusAmount] = useState('5.00');
  const [bonusReason, setBonusReason] = useState('Bônus por excelente comportamento na semana!');

  // Filter pending review missions
  const pendingMissions = missions.filter((m) => m.status === 'EM_ANALISE' || m.lastSubmission?.parentApproved === false);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const money = parseFloat(newMoney.replace(',', '.'));
    const xp = parseInt(newXp, 10);
    const coins = parseInt(newCoins, 10);

    if (!newTitle.trim() || isNaN(money) || isNaN(xp)) return;

    soundManager.playPop();
    onCreateMission({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Cumprir a tarefa com capricho.',
      category: newCategory,
      moneyReward: money,
      xpReward: xp,
      coinsReward: coins,
      frequency: newFrequency,
      icon: newCategory === 'estudos' ? 'BookOpen' : newCategory === 'saude' ? 'Sparkles' : 'Utensils',
      createdBy: newCreator,
      proofRequired: newProof,
    });

    setNewTitle('');
    setNewDesc('');
    setIsCreatingMission(false);
  };

  const handleConfirmPayout = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payoutAmount.replace(',', '.'));
    if (isNaN(amount) || amount <= 0 || amount > profile.vaultBalance) return;

    soundManager.playPop();
    onRegisterPayout(amount, payoutNote);
    setPayoutModalOpen(false);
  };

  const handleConfirmBonus = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(bonusAmount.replace(',', '.'));
    if (isNaN(amount) || amount <= 0) return;

    soundManager.playCoin();
    soundManager.playLevelUp();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    onBonusCredit(amount, bonusReason);
    setBonusModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Centro de Comando dos Pais */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              Painel de Controle dos Pais
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Supervisão de {profile.name}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Centro de Comando & Mesada
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Crie missões com valores personalizados em R$ e XP. O Herói Guia avalia os envios e você tem a palavra final para liberação da mesada.
          </p>
        </div>

        {/* Action quick buttons */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <button
            onClick={() => {
              soundManager.playPop();
              setPayoutModalOpen(true);
            }}
            className="flex-1 md:flex-initial bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <DollarSign className="w-4 h-4" />
            <span>Pagar Mesada</span>
          </button>

          <button
            onClick={() => {
              soundManager.playPop();
              setBonusModalOpen(true);
            }}
            className="flex-1 md:flex-initial bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Dar Bônus</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('aprovacoes')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'aprovacoes'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Feed de Validação</span>
          {pendingMissions.length > 0 && (
            <span className="bg-amber-400 text-slate-950 text-xs font-black px-2 py-0.2 rounded-full">
              {pendingMissions.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('missoes')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'missoes'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Edit2 className="w-4 h-4" />
          <span>Gerenciar Missões ({missions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('financeiro')}
          className={`pb-3 px-4 font-bold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'financeiro'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Gestão da Mesada & Extrato</span>
        </button>
      </div>

      {/* Tab 1: Feed de Validação / Aprovações */}
      {activeTab === 'aprovacoes' && (
        <div className="space-y-4">
          {pendingMissions.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-white">
                Nenhuma missão aguardando aprovação!
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Todas as tarefas enviadas por {profile.name} já foram validadas ou aguardam novas realizações da criança.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingMissions.map((mission) => {
                const sub = mission.lastSubmission;
                return (
                  <div
                    key={mission.id}
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md"
                  >
                    <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                            Aguardando Confirmação dos Pais
                          </span>
                          <span className="text-xs text-slate-400">
                            Criada por: <strong className="text-slate-200">{mission.createdBy}</strong>
                          </span>
                        </div>

                        <h3 className="text-xl font-black text-white">
                          {mission.title}
                        </h3>

                        {/* Child notes & Image */}
                        <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
                          <div>
                            <span className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                              💬 Relato de {profile.name}:
                            </span>
                            <p className="text-sm font-medium text-slate-200 italic">
                              "{sub?.childNotes || 'Missão realizada!'}"
                            </p>
                          </div>

                          {sub?.imageUrl && (
                            <div>
                              <span className="text-[11px] font-bold uppercase text-slate-400 block mb-1.5 flex items-center gap-1">
                                <Camera className="w-3.5 h-3.5" /> Foto de Prova Enviada:
                              </span>
                              <img
                                src={sub.imageUrl}
                                alt="Prova"
                                referrerPolicy="no-referrer"
                                className="w-48 h-32 object-cover rounded-xl border border-slate-700 shadow-sm"
                              />
                            </div>
                          )}

                          {/* AI Herói Guia recommendation */}
                          {sub?.aiFeedback && (
                            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                              <span className="text-xs font-bold text-blue-400 flex items-center gap-1 mb-1">
                                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Parecer do Herói Guia (IA):
                              </span>
                              <p className="text-xs text-slate-300">
                                {sub.aiFeedback.feedback_pais}
                              </p>
                              <span className="text-[11px] font-bold text-emerald-400 block mt-1">
                                Sugestão de crédito no cofre: {sub.aiFeedback.saldo_sugerido_cofre}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Parent Decision Card */}
                      <div className="w-full lg:w-72 bg-slate-950/80 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                            Recompensa Prevista:
                          </span>
                          <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center mb-3">
                            <span className="text-2xl font-black text-emerald-400">
                              R$ {mission.moneyReward.toFixed(2).replace('.', ',')}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              + {mission.xpReward} XP & {mission.coinsReward} Moedas
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <button
                            onClick={() => {
                              soundManager.playMissionComplete();
                              soundManager.playCoin();
                              confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
                              onApproveMission(mission.id);
                            }}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Aprovar & Creditar R$ {mission.moneyReward.toFixed(2)}</span>
                          </button>

                          <button
                            onClick={() => {
                              soundManager.playPop();
                              onRejectMission(mission.id, 'Precisa caprichar mais um pouquinho!');
                            }}
                            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-400 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Pedir Ajuste</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Gerenciar Missões */}
      {activeTab === 'missoes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-900 p-5 rounded-2xl border border-slate-800">
            <div>
              <h3 className="font-black text-white text-base">
                Catálogo de Missões ({missions.length})
              </h3>
              <p className="text-xs text-slate-400">
                Parametrize valores em dinheiro, XP e frequência de cada tarefa.
              </p>
            </div>

            <button
              onClick={() => {
                soundManager.playPop();
                setIsCreatingMission(true);
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Nova Missão</span>
            </button>
          </div>

          {missions.length === 0 ? (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-black text-white">
                  Nenhuma missão cadastrada ainda
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Crie missões personalizadas com valores em R$ para {profile.name} ou adicione com 1 clique um dos modelos sugeridos abaixo:
                </p>
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-3">
                  💡 Sugestões Rápidas de Missões (1 Clique para Adicionar):
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {SUGGESTED_MISSION_TEMPLATES.map((tmpl, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="font-bold text-sm text-white">{tmpl.title}</h5>
                          <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                            R$ {tmpl.moneyReward.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{tmpl.description}</p>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] text-blue-400 font-bold">
                          +{tmpl.xpReward} XP • {tmpl.coinsReward} Moedas
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playPop();
                            onCreateMission(tmpl);
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Adicionar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missions.map((mission) => (
                <div
                  key={mission.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Criada por: {mission.createdBy}
                      </span>
                      <button
                        onClick={() => {
                          soundManager.playPop();
                          onDeleteMission(mission.id);
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                        title="Excluir missão"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h4 className="font-black text-white text-base">
                      {mission.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {mission.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        R$ {mission.moneyReward.toFixed(2).replace('.', ',')}
                      </span>
                      <span className="text-xs font-bold text-blue-400 flex items-center gap-0.5">
                        <Zap className="w-3.5 h-3.5 fill-blue-400" /> {mission.xpReward} XP
                      </span>
                    </div>

                    <span className="text-[11px] font-medium text-slate-500">
                      {mission.frequency} • {mission.proofRequired}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Gestão Financeira & Mesada */}
      {activeTab === 'financeiro' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">
                Saldo Acumulado no Cofre
              </span>
              <h3 className="text-3xl font-black text-emerald-400 mt-1">
                R$ {profile.vaultBalance.toFixed(2).replace('.', ',')}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Valor total conquistado pelas missões
              </p>
            </div>

            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">
                Total Pago (Histórico)
              </span>
              <h3 className="text-3xl font-black text-blue-400 mt-1">
                R$ {profile.totalEarnedAllTime.toFixed(2).replace('.', ',')}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Desde o início do uso do app
              </p>
            </div>

            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">
                Moedas de Herói
              </span>
              <h3 className="text-3xl font-black text-amber-400 mt-1">
                {profile.heroCoins} 🪙
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Pontos de gamificação acumulados
              </p>
            </div>
          </div>

          {/* Ledger */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-black text-white mb-4">
              Extrato Completo de Mesada
            </h3>

            <div className="divide-y divide-slate-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-slate-200">
                      {tx.description}
                    </h5>
                    <span className="text-[11px] text-slate-500">{tx.date}</span>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
                        tx.amount > 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.amount > 0 ? '+' : ''} R$ {Math.abs(tx.amount).toFixed(2).replace('.', ',')}
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      Saldo: R$ {tx.balanceAfter.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Criar Missão */}
      <AnimatePresence>
        {isCreatingMission && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-slate-100 shadow-2xl my-8"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-white">Cadastrar Nova Missão</h3>
                <button onClick={() => setIsCreatingMission(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Título da Missão:
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Ler 15 minutos, Limpar a mesa após o jantar"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Critérios de Conclusão / Descrição:
                  </label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="O que a criança precisa fazer exatamente para a IA validar..."
                    className="w-full h-20 p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Valor (R$):
                    </label>
                    <input
                      type="number"
                      step="0.50"
                      min="0.50"
                      required
                      value={newMoney}
                      onChange={(e) => setNewMoney(e.target.value)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      XP de Herói:
                    </label>
                    <input
                      type="number"
                      step="5"
                      min="5"
                      required
                      value={newXp}
                      onChange={(e) => setNewXp(e.target.value)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Moedas:
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      value={newCoins}
                      onChange={(e) => setNewCoins(e.target.value)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Categoria:
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    >
                      <option value="casa">Casa & Quarto</option>
                      <option value="estudos">Estudos</option>
                      <option value="saude">Saúde</option>
                      <option value="ajuda">Ajuda / Pet</option>
                      <option value="disciplina">Disciplina</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Frequência:
                    </label>
                    <select
                      value={newFrequency}
                      onChange={(e) => setNewFrequency(e.target.value as any)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    >
                      <option value="diaria">Diária</option>
                      <option value="semanal">Semanal</option>
                      <option value="unica">Única</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Criador:
                    </label>
                    <select
                      value={newCreator}
                      onChange={(e) => setNewCreator(e.target.value as any)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    >
                      <option value="Mãe">Mãe</option>
                      <option value="Pai">Pai</option>
                      <option value="Responsável">Responsável</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsCreatingMission(false)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-blue-500/20 cursor-pointer"
                  >
                    Salvar Missão
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Pagar Mesada */}
      <AnimatePresence>
        {payoutModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-black text-white">
                  Registrar Pagamento de Mesada
                </h3>
                <button onClick={() => setPayoutModalOpen(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmPayout} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Valor a Pagar (R$):
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="1"
                    max={profile.vaultBalance}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-lg font-black text-white focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Saldo disponível no cofre: R$ {profile.vaultBalance.toFixed(2)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Descrição / Meio:
                  </label>
                  <input
                    type="text"
                    value={payoutNote}
                    onChange={(e) => setPayoutNote(e.target.value)}
                    placeholder="Ex: Pix para a conta infantil ou dinheiro físico"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayoutModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    Confirmar Saque
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Dar Bônus */}
      <AnimatePresence>
        {bonusModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-black text-white">
                  Dar Bônus Especial no Cofre
                </h3>
                <button onClick={() => setBonusModalOpen(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmBonus} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Valor do Bônus (R$):
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="0.50"
                    value={bonusAmount}
                    onChange={(e) => setBonusAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-lg font-black text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Motivo do Reconhecimento:
                  </label>
                  <input
                    type="text"
                    value={bonusReason}
                    onChange={(e) => setBonusReason(e.target.value)}
                    placeholder="Ex: Tirou 10 na prova de Ciências!"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBonusModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-xs shadow-lg shadow-amber-500/20 cursor-pointer"
                  >
                    Creditar Bônus de Herói
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
