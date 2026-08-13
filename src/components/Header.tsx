import React from 'react';
import { HeroProfile } from '../types';
import {
  Shield,
  Coins,
  PiggyBank,
  Volume2,
  VolumeX,
  Trophy,
  Users,
  LogOut,
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface HeaderProps {
  profile: HeroProfile;
  parentName?: string;
  activeView: 'crianca' | 'pais';
  onSwitchView: (view: 'crianca' | 'pais') => void;
  onOpenBadges: () => void;
  onLogout: () => void;
  pendingApprovalsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  parentName,
  activeView,
  onSwitchView,
  onOpenBadges,
  onLogout,
  pendingApprovalsCount,
}) => {
  const [muted, setMuted] = React.useState(soundManager.isMuted());

  const handleToggleSound = () => {
    const isMutedNow = soundManager.toggleMute();
    setMuted(isMutedNow);
    if (!isMutedNow) soundManager.playPop();
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 border text-white font-black text-2xl"
              style={{
                backgroundColor: profile.avatar.costumeColor || '#2563eb',
                borderColor: profile.avatar.capeColor || '#dc2626',
              }}
            >
              <span>{profile.avatar.emblem || '⚡'}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-xl tracking-tight text-white">
                  Herói {profile.name}
                </h1>
                <div className="bg-slate-800/90 px-2 py-0.5 rounded-full border border-slate-700">
                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
                    Nv. {profile.level}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                {profile.heroCodename} • {profile.rankTitle}
              </p>
            </div>
          </div>

          {/* Mobile Mode Switcher */}
          <div className="flex md:hidden items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => onSwitchView('crianca')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                activeView === 'crianca'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Herói
            </button>
            <button
              onClick={() => onSwitchView('pais')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all relative ${
                activeView === 'pais'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pais
              {pendingApprovalsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Live Hero Stats & Actions */}
        <div className="flex items-center gap-3 sm:gap-5 flex-wrap justify-center">
          {/* Cofre Saldo */}
          <div className="flex flex-col items-end bg-slate-950/60 border border-slate-800 px-3.5 py-1.5 rounded-2xl">
            <span className="text-[10px] uppercase tracking-tighter text-slate-400 font-bold flex items-center gap-1">
              <PiggyBank className="w-3 h-3 text-emerald-400" /> Cofre de Herói
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-400">
              R$ {profile.vaultBalance.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <div className="hidden sm:block w-px h-8 bg-slate-800"></div>

          {/* Moedas */}
          <div className="flex flex-col items-end bg-slate-950/60 border border-slate-800 px-3.5 py-1.5 rounded-2xl">
            <span className="text-[10px] uppercase tracking-tighter text-slate-400 font-bold flex items-center gap-1">
              <Coins className="w-3 h-3 text-amber-400" /> Moedas
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-400 flex items-center gap-1.5">
              {profile.heroCoins}
            </span>
          </div>

          {/* Badges Trophy Button */}
          <button
            onClick={() => {
              soundManager.playPop();
              onOpenBadges();
            }}
            title="Ver Sala de Troféus"
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700/80 text-amber-400 rounded-2xl border border-slate-700 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-bold hidden sm:inline text-slate-200">Troféus</span>
          </button>

          {/* Audio toggle */}
          <button
            onClick={handleToggleSound}
            title={muted ? 'Ativar Efeitos Sonoros' : 'Silenciar Efeitos'}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 rounded-2xl border border-slate-700 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Desktop Mode Switcher */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => onSwitchView('crianca')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                activeView === 'crianca'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Quartel da Criança</span>
            </button>

            <button
              onClick={() => onSwitchView('pais')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 relative cursor-pointer ${
                activeView === 'pais'
                  ? 'bg-slate-800 text-white shadow-md border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Painel dos Pais</span>
              {pendingApprovalsCount > 0 && (
                <span className="w-4 h-4 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center ml-0.5">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>
          </div>

          {/* Logout / Trocar de Família */}
          <button
            onClick={() => {
              soundManager.playPop();
              onLogout();
            }}
            title="Sair / Trocar de Conta"
            className="p-2.5 bg-slate-800/60 hover:bg-rose-950/50 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 rounded-2xl border border-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-xs font-bold hidden lg:inline">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
};
