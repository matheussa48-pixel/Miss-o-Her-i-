import React, { useState } from 'react';
import { HeroProfile, SavingsGoal, VaultTransaction } from '../types';
import {
  PiggyBank,
  Coins,
  Sparkles,
  TrendingUp,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Lock,
  Gamepad2,
  Waves,
  Gift,
  Target,
  DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';

interface HeroVaultPanelProps {
  profile: HeroProfile;
  goals: SavingsGoal[];
  transactions: VaultTransaction[];
  onAddGoal: (newGoal: Omit<SavingsGoal, 'id' | 'createdAt' | 'completed'>) => void;
  onAllocateToGoal: (goalId: string, amount: number) => void;
}

const GOAL_ICONS: Record<string, React.ElementType> = {
  Gamepad2,
  Waves,
  Gift,
  Target,
  DollarSign,
};

export const HeroVaultPanel: React.FC<HeroVaultPanelProps> = ({
  profile,
  goals,
  transactions,
  onAddGoal,
  onAllocateToGoal,
}) => {
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState('Brinquedo');
  const [goalTarget, setGoalTarget] = useState('');
  const [selectedGoalForDeposit, setSelectedGoalForDeposit] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('5.00');

  const totalAllocatedToGoals = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const availableInVault = Math.max(0, profile.vaultBalance - totalAllocatedToGoals);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTarget.replace(',', '.'));
    if (!goalTitle.trim() || isNaN(target) || target <= 0) return;

    soundManager.playPop();
    onAddGoal({
      title: goalTitle.trim(),
      category: goalCategory,
      targetAmount: target,
      currentAmount: 0,
      icon: 'Gift',
    });

    setGoalTitle('');
    setGoalTarget('');
    setIsAddingGoal(false);
  };

  const handleDepositToGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalForDeposit) return;
    const amount = parseFloat(depositAmount.replace(',', '.'));
    if (isNaN(amount) || amount <= 0 || amount > availableInVault) return;

    soundManager.playCoin();
    onAllocateToGoal(selectedGoalForDeposit.id, amount);

    if (selectedGoalForDeposit.currentAmount + amount >= selectedGoalForDeposit.targetAmount) {
      soundManager.playLevelUp();
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    }

    setSelectedGoalForDeposit(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Vault Hero Card */}
      <div className="bg-slate-900/90 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-slate-800/90 border border-slate-700 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <PiggyBank className="w-3.5 h-3.5" />
                Cofre de Herói
              </span>
              <span className="text-xs text-slate-400 font-medium">
                Transparência Monetária
              </span>
            </div>

            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl text-emerald-400 font-bold">R$</span>
              <span className="text-emerald-400">{profile.vaultBalance.toFixed(2).replace('.', ',')}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Saldo total de mesada acumulado cumprindo missões!
            </p>
          </div>

          {/* Quick Metrics in Vault */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl flex-1 md:flex-initial min-w-[130px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Disponível Livre
              </span>
              <span className="text-xl font-black text-white">
                R$ {availableInVault.toFixed(2).replace('.', ',')}
              </span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl flex-1 md:flex-initial min-w-[130px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1">
                <Coins className="w-3 h-3 text-amber-400" /> Moedas
              </span>
              <span className="text-xl font-black text-amber-400">
                {profile.heroCoins}
              </span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl flex-1 md:flex-initial min-w-[130px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Total Ganho
              </span>
              <span className="text-xl font-black text-slate-200">
                R$ {profile.totalEarnedAllTime.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Meus Sonhos & Metas de Poupança (Savings Goals) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-white">
                Meus Sonhos & Metas de Poupança
              </h3>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Guarde uma parte do seu saldo para conquistar seus maiores desejos!
            </p>
          </div>

          <button
            onClick={() => {
              soundManager.playPop();
              setIsAddingGoal(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Sonho</span>
          </button>
        </div>

        {/* Goals Grid */}
        {goals.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
              <Gift className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-white">Nenhum sonho cadastrado ainda</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Clique no botão "+ Novo Sonho" acima para definir um brinquedo, passeio ou objetivo de poupança com seu saldo!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => {
              const Icon = GOAL_ICONS[goal.icon] || Gift;
              const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const isFinished = goal.currentAmount >= goal.targetAmount;

              return (
                <div
                  key={goal.id}
                  className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    isFinished
                      ? 'bg-slate-950/60 border-emerald-500/30 shadow-lg'
                      : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-blue-400 shadow-sm text-2xl">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase text-blue-400 bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 rounded-md">
                          {goal.category}
                        </span>
                        <h4 className="font-bold text-white text-base leading-tight mt-1">
                          {goal.title}
                        </h4>
                      </div>
                    </div>

                    {isFinished && (
                      <span className="text-xs font-black bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Conquistado!
                      </span>
                    )}
                  </div>

                  {/* Progress amounts */}
                  <div className="flex items-baseline justify-between text-xs font-bold mb-2">
                    <span className="text-slate-400">
                      Guardado: <strong className="text-emerald-400 text-sm">R$ {goal.currentAmount.toFixed(2).replace('.', ',')}</strong>
                    </span>
                    <span className="text-slate-400">
                      Meta: R$ {goal.targetAmount.toFixed(2).replace('.', ',')}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className={`h-full rounded-full transition-all ${
                        isFinished
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                      }`}
                    />
                  </div>

                  {/* Action button: Allocate money from available vault */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-xs font-bold text-slate-400">
                      {progress}% concluído
                    </span>

                    {!isFinished && (
                      <button
                        onClick={() => {
                          soundManager.playPop();
                          setSelectedGoalForDeposit(goal);
                        }}
                        disabled={availableInVault <= 0}
                        className="text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 hover:border-emerald-500/40 px-3 py-1.5 rounded-xl transition-colors disabled:opacity-30 cursor-pointer"
                      >
                        + Guardar Saldo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Extrato / Transações Recentes */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-black text-white">
              Histórico do Cofre de Herói
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Extrato transparente
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 text-xs">
            Nenhuma transação registrada ainda. Complete missões para ver seu extrato aqui!
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                      tx.amount > 0
                        ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400'
                        : 'bg-rose-950/60 border-rose-500/30 text-rose-400'
                    }`}
                  >
                    {tx.amount > 0 ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-200 text-xs sm:text-sm">
                      {tx.description}
                    </h5>
                    <span className="text-[11px] text-slate-400 font-medium">{tx.date}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-sm font-black ${
                      tx.amount > 0
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {tx.amount > 0 ? '+' : ''} R$ {Math.abs(tx.amount).toFixed(2).replace('.', ',')}
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Saldo: R$ {tx.balanceAfter.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Criar Novo Sonho */}
      <AnimatePresence>
        {isAddingGoal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black text-white">Criar Novo Sonho de Poupança</h3>
                </div>
                <button
                  onClick={() => setIsAddingGoal(false)}
                  className="text-slate-400 hover:text-white font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Nome do Sonho / Recompensa:
                  </label>
                  <input
                    type="text"
                    required
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="Ex: Bicicleta Nova, Jogo do Nintendo, etc."
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Categoria:
                    </label>
                    <select
                      value={goalCategory}
                      onChange={(e) => setGoalCategory(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Brinquedo">Brinquedo</option>
                      <option value="Experiência">Experiência / Passeio</option>
                      <option value="Livro">Livro ou Curso</option>
                      <option value="Eletrônico">Eletrônico</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Valor da Meta (R$):
                    </label>
                    <input
                      type="number"
                      step="0.50"
                      required
                      min="1"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      placeholder="Ex: 80.00"
                      className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddingGoal(false)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-black text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                  >
                    Salvar Sonho
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Alocar Saldo no Sonho */}
      <AnimatePresence>
        {selectedGoalForDeposit && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <PiggyBank className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-black text-white">Guardar no Sonho</h3>
                </div>
                <button
                  onClick={() => setSelectedGoalForDeposit(null)}
                  className="text-slate-400 hover:text-white font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl mb-4 border border-slate-800">
                <h4 className="font-bold text-sm text-white">{selectedGoalForDeposit.title}</h4>
                <div className="flex justify-between text-xs text-slate-400 mt-1.5">
                  <span>Já guardado: R$ {selectedGoalForDeposit.currentAmount.toFixed(2)}</span>
                  <span>Meta: R$ {selectedGoalForDeposit.targetAmount.toFixed(2)}</span>
                </div>
              </div>

              <form onSubmit={handleDepositToGoal} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Quanto deseja guardar agora?
                    </label>
                    <span className="text-[11px] font-bold text-emerald-400">
                      Livre no Cofre: R$ {availableInVault.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="number"
                    step="0.50"
                    min="0.50"
                    max={availableInVault}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-base font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Quick amount chips */}
                <div className="flex gap-2">
                  {['2.00', '5.00', '10.00', availableInVault.toFixed(2)].map((val, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDepositAmount(val)}
                      className="flex-1 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                    >
                      R$ {parseFloat(val).toFixed(2)}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedGoalForDeposit(null)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs cursor-pointer transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs shadow-lg shadow-emerald-500/25 cursor-pointer transition-all"
                  >
                    Confirmar Depósito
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
