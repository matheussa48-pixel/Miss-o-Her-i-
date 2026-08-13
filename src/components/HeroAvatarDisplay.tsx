import React, { useState } from 'react';
import { HeroProfile } from '../types';
import { HERO_RANKS } from '../data/initialData';
import { Sparkles, Trophy, Zap, Shield, Flame, Palette } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundManager } from '../utils/soundEffects';

interface HeroAvatarDisplayProps {
  profile: HeroProfile;
  onUpdateAvatar?: (newAvatar: HeroProfile['avatar']) => void;
}

export const HeroAvatarDisplay: React.FC<HeroAvatarDisplayProps> = ({ profile, onUpdateAvatar }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempAvatar, setTempAvatar] = useState(profile.avatar);

  const currentRank = HERO_RANKS.find((r) => r.level === profile.level) || HERO_RANKS[0];
  const nextRank = HERO_RANKS.find((r) => r.level === profile.level + 1);

  const currentLevelMinXp = currentRank.minXp;
  const currentLevelMaxXp = currentRank.maxXp;
  const xpInLevel = Math.max(0, profile.xp - currentLevelMinXp);
  const xpNeeded = currentLevelMaxXp - currentLevelMinXp;
  const progressPercent = Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));

  const heroEmblems = ['⚡', '🛡️', '⭐', '🔥', '🌟', '🚀', '🦁', '👑'];
  const costumeColors = [
    { name: 'Azul Cósmico', hex: '#2563eb' },
    { name: 'Vermelho Fúria', hex: '#dc2626' },
    { name: 'Verde Esmeralda', hex: '#16a34a' },
    { name: 'Roxo Estelar', hex: '#9333ea' },
    { name: 'Dourado Campeão', hex: '#ca8a04' },
    { name: 'Preto Sombra', hex: '#1e293b' },
  ];

  const handleSaveAvatar = () => {
    soundManager.playPop();
    if (onUpdateAvatar) {
      onUpdateAvatar(tempAvatar);
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
      {/* Top subtle sleek gradient line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>

      {/* Decorative ambient hero glow */}
      <div
        className="absolute -right-12 -top-12 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: profile.avatar.costumeColor }}
      />

      <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
        {/* Avatar visual figure */}
        <div className="relative group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-4xl shadow-xl relative border border-slate-700 bg-slate-950/80"
            style={{
              boxShadow: `0 0 25px ${profile.avatar.costumeColor}55`,
            }}
          >
            {/* Cape representation */}
            <div
              className="absolute -inset-1 rounded-2xl opacity-40 -z-10 blur-sm"
              style={{ backgroundColor: profile.avatar.capeColor }}
            />
            {/* Emblem center */}
            <span className="transform drop-shadow-md select-none">{profile.avatar.emblem}</span>

            {/* Level badge */}
            <div className="absolute -bottom-2 -right-2 bg-slate-900 border border-slate-700 text-blue-400 font-black text-xs px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
              <span>Nv. {profile.level}</span>
            </div>
          </motion.div>

          <button
            onClick={() => {
              soundManager.playPop();
              setTempAvatar(profile.avatar);
              setIsEditing(true);
            }}
            className="mt-2 text-[11px] font-bold text-slate-400 hover:text-white flex items-center justify-center gap-1 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 py-1 px-2.5 rounded-xl w-full transition-colors"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Customizar</span>
          </button>
        </div>

        {/* Hero details & XP bar */}
        <div className="flex-1 w-full text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2.5 justify-center sm:justify-start">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{profile.name}</h2>
                <div className="bg-slate-800 px-3 py-0.5 rounded-full border border-slate-700">
                  <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">
                    {profile.heroCodename}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-400 flex items-center gap-1.5 justify-center sm:justify-start mt-1">
                <Shield className="w-4 h-4 text-blue-400" />
                <span>{profile.rankTitle} • {profile.heroTitle}</span>
              </p>
            </div>

            {/* Streak & missions stat badges */}
            <div className="flex items-center gap-2">
              <div className="bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-amber-400 text-xs font-bold shadow-sm">
                <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>{profile.streakDays} Dias Seguidos</span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-blue-400 text-xs font-bold shadow-sm">
                <Trophy className="w-4 h-4 text-blue-400" />
                <span>{profile.completedMissionsCount} Missões</span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-3 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center text-xs font-bold mb-2">
              <span className="flex items-center gap-1.5 text-blue-400">
                <Zap className="w-3.5 h-3.5 fill-blue-400" />
                <span className="font-mono">
                  {profile.xp} / {currentLevelMaxXp} XP
                </span>
                <span className="text-[10px] text-slate-500 font-normal ml-1">
                  (+{xpInLevel} no Nível {profile.level})
                </span>
              </span>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {nextRank ? `Próximo: ${nextRank.title} (Nv. ${nextRank.level})` : 'Nível Máximo!'}
              </span>
            </div>

            {/* Progress track */}
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.6)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Customizador de Avatar */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border-2 border-indigo-500 rounded-3xl p-6 max-w-md w-full text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black">Personalize seu Herói</h3>
                </div>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-slate-400 hover:text-white text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Avatar Preview */}
              <div className="flex justify-center mb-6">
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl border-4 border-amber-400 bg-slate-800 shadow-2xl relative"
                  style={{
                    boxShadow: `0 0 25px ${tempAvatar.costumeColor}88`,
                  }}
                >
                  <span>{tempAvatar.emblem}</span>
                </div>
              </div>

              {/* Emblem Selection */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Emblema do Peito
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {heroEmblems.map((emb) => (
                    <button
                      key={emb}
                      onClick={() => {
                        soundManager.playPop();
                        setTempAvatar((prev) => ({ ...prev, emblem: emb }));
                      }}
                      className={`h-12 text-2xl rounded-xl flex items-center justify-center transition-all ${
                        tempAvatar.emblem === emb
                          ? 'bg-amber-400 text-slate-950 scale-105 ring-2 ring-amber-300 font-bold'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {emb}
                    </button>
                  ))}
                </div>
              </div>

              {/* Uniform Color Selection */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Cor do Uniforme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {costumeColors.map((color) => (
                    <button
                      key={color.hex}
                      onClick={() => {
                        soundManager.playPop();
                        setTempAvatar((prev) => ({ ...prev, costumeColor: color.hex }));
                      }}
                      className={`p-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                        tempAvatar.costumeColor === color.hex
                          ? 'border-white ring-2 ring-white/60 scale-105'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      <span className="w-3 h-3 rounded-full bg-white/40 border border-white" />
                      <span className="truncate">{color.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveAvatar}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 transition-all"
                >
                  Salvar Uniforme
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
