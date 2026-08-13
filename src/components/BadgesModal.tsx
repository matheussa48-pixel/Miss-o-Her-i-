import React from 'react';
import { Badge, HeroProfile } from '../types';
import { ALL_BADGES } from '../data/initialData';
import { Trophy, Rocket, Home, PiggyBank, Flame, Brain, Heart, Lock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundManager } from '../utils/soundEffects';

interface BadgesModalProps {
  profile: HeroProfile;
  isOpen: boolean;
  onClose: () => void;
}

const BADGE_ICONS: Record<string, React.ElementType> = {
  Rocket,
  Home,
  PiggyBank,
  Flame,
  Brain,
  Heart,
};

export const BadgesModal: React.FC<BadgesModalProps> = ({ profile, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-slate-100 shadow-2xl relative max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/10 border border-amber-400/20 text-amber-400 flex items-center justify-center font-black shadow-md">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Sala de Troféus de Herói</h3>
              <p className="text-xs text-slate-400">
                {profile.badges.length} de {ALL_BADGES.length} medalhas conquistadas
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playPop();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {ALL_BADGES.map((badge) => {
            const isUnlocked = profile.badges.includes(badge.id);
            const Icon = BADGE_ICONS[badge.icon] || Trophy;

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                  isUnlocked
                    ? 'bg-slate-950/80 border-slate-800 shadow-sm'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-50'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-md ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isUnlocked ? <Icon className="w-7 h-7" /> : <Lock className="w-6 h-6" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-sm text-white">
                      {badge.title}
                    </h4>
                    {isUnlocked && (
                      <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Desbloqueada
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={() => {
              soundManager.playPop();
              onClose();
            }}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 font-bold text-xs rounded-xl text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            Fechar Sala de Troféus
          </button>
        </div>
      </motion.div>
    </div>
  );
};
