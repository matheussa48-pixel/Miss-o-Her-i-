import React from 'react';
import { Mission } from '../types';
import {
  Utensils,
  BedDouble,
  BookOpen,
  GraduationCap,
  Boxes,
  HeartHandshake,
  CheckCircle2,
  Clock,
  Coins,
  Zap,
  Sparkles,
  Camera,
  FileText,
  User,
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface MissionCardProps {
  mission: Mission;
  onOpenSubmitModal: (mission: Mission) => void;
  isParentView?: boolean;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Utensils,
  BedDouble,
  BookOpen,
  GraduationCap,
  Boxes,
  HeartHandshake,
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  casa: { bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', text: 'text-emerald-400', label: 'Casa & Quarto' },
  estudos: { bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400', text: 'text-blue-400', label: 'Estudos & Foco' },
  saude: { bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400', text: 'text-rose-400', label: 'Saúde & Higiene' },
  ajuda: { bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400', text: 'text-amber-400', label: 'Família & Cuidado' },
  disciplina: { bg: 'bg-purple-500/10 border-purple-500/30 text-purple-400', text: 'text-purple-400', label: 'Disciplina & Rotina' },
};

export const MissionCard: React.FC<MissionCardProps> = ({
  mission,
  onOpenSubmitModal,
  isParentView = false,
}) => {
  const IconComponent = ICON_MAP[mission.icon] || Sparkles;
  const categoryInfo = CATEGORY_COLORS[mission.category] || CATEGORY_COLORS.casa;

  const isCompleted = mission.status === 'CONCLUIDA';
  const isPending = mission.status === 'EM_ANALISE';

  return (
    <div
      className={`rounded-3xl p-5 sm:p-6 transition-all duration-200 border relative overflow-hidden flex flex-col justify-between backdrop-blur-xl ${
        isCompleted
          ? 'bg-slate-900/60 border-emerald-500/30 shadow-lg'
          : isPending
          ? 'bg-slate-900/60 border-amber-500/30 shadow-lg'
          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/95 shadow-xl'
      }`}
    >
      {/* Top badges: category & creator */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span
            className={`text-[11px] font-bold px-3 py-0.5 rounded-full border ${categoryInfo.bg}`}
          >
            {categoryInfo.label}
          </span>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium bg-slate-950/50 px-2.5 py-0.5 rounded-full border border-slate-800">
            <User className="w-3 h-3 text-slate-400" />
            <span>Por: <strong className="text-slate-200">{mission.createdBy}</strong></span>
          </div>
        </div>

        {/* Title and Icon */}
        <div className="flex items-start gap-3.5 mb-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 border ${
              isCompleted
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400 shadow-lg shadow-blue-500/10'
            }`}
          >
            <IconComponent className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base leading-snug">
              {mission.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed line-clamp-2">
              {mission.description}
            </p>
          </div>
        </div>

        {/* Proof type & frequency indicator */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-[11px] font-medium bg-slate-800/80 border border-slate-700/80 text-slate-300 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
            {mission.proofRequired === 'foto' ? (
              <>
                <Camera className="w-3 h-3 text-blue-400" /> Prova em Foto
              </>
            ) : mission.proofRequired === 'ambos' ? (
              <>
                <Camera className="w-3 h-3 text-blue-400" /> Foto + Relato
              </>
            ) : (
              <>
                <FileText className="w-3 h-3 text-slate-400" /> Relato Escrito
              </>
            )}
          </span>

          <span className="text-[11px] font-medium bg-slate-800/80 border border-slate-700/80 text-slate-300 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {mission.frequency === 'diaria' ? 'Diária' : mission.frequency === 'semanal' ? 'Semanal' : 'Única'}
          </span>
        </div>
      </div>

      {/* Reward strip & Action button */}
      <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3">
        {/* Recompensas definidas pelos pais */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950/70 border border-slate-800 px-3 py-1 rounded-xl">
            <span className="text-xs font-black text-emerald-400">
              + R$ {mission.moneyReward.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <span className="flex items-center gap-0.5 text-blue-400">
              <Zap className="w-3.5 h-3.5 fill-blue-400" />
              {mission.xpReward} XP
            </span>
            <span className="flex items-center gap-0.5 text-amber-400">
              <Coins className="w-3.5 h-3.5" />
              {mission.coinsReward}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div>
          {isCompleted ? (
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
              <span>Concluída!</span>
            </div>
          ) : isPending ? (
            <div className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-xl">
              <Clock className="w-4 h-4 animate-spin text-amber-400" />
              <span>Em Análise</span>
            </div>
          ) : (
            <button
              onClick={() => {
                soundManager.playPop();
                onOpenSubmitModal(mission);
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isParentView ? 'Ver Missão' : 'Cumprir Missão'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
