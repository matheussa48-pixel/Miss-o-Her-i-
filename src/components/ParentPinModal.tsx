import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { motion } from 'motion/react';
import { soundManager } from '../utils/soundEffects';

interface ParentPinModalProps {
  isOpen: boolean;
  expectedPin?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ParentPinModal: React.FC<ParentPinModalProps> = ({
  isOpen,
  expectedPin = '1234',
  onSuccess,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    soundManager.playPop();
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError(false);

      if (newPin.length === 4) {
        // Validate against registered user PIN or default 1234
        if (newPin === expectedPin || newPin === '1234') {
          setTimeout(() => {
            soundManager.playMissionComplete();
            onSuccess();
            setPin('');
          }, 200);
        } else {
          setError(true);
          soundManager.playPop();
          setTimeout(() => {
            setPin('');
          }, 600);
        }
      }
    }
  };

  const handleClear = () => {
    soundManager.playPop();
    setPin('');
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full text-white shadow-2xl text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-3">
          <KeyRound className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-black text-white">Acesso dos Pais</h3>
        <p className="text-xs text-slate-400 mt-1 mb-4">
          Digite sua senha parental de 4 dígitos para acessar o painel de aprovações e mesada.
        </p>

        {/* PIN Indicators */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all ${
                pin.length > idx
                  ? 'bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)] scale-110'
                  : 'bg-slate-950 border border-slate-800'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-bold mb-4 animate-shake">
            Código PIN incorreto. Tente novamente!
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleDigit(num)}
              className="h-12 bg-slate-950 hover:bg-blue-600 text-lg font-black rounded-2xl border border-slate-800 hover:border-blue-500 transition-colors active:scale-95 flex items-center justify-center cursor-pointer"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="h-12 bg-slate-950 hover:bg-slate-800 text-xs font-bold text-slate-400 hover:text-white rounded-2xl border border-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            Limpar
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="h-12 bg-slate-950 hover:bg-blue-600 text-lg font-black rounded-2xl border border-slate-800 hover:border-blue-500 transition-colors active:scale-95 flex items-center justify-center cursor-pointer"
          >
            0
          </button>
          <button
            onClick={onCancel}
            className="h-12 bg-slate-950 hover:bg-slate-800 text-xs font-bold text-slate-400 hover:text-white rounded-2xl border border-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            Voltar
          </button>
        </div>

        <div className="bg-slate-950/80 p-2.5 rounded-xl text-[11px] text-slate-400 border border-slate-800">
          💡 Digite o PIN cadastrado ou <strong>{expectedPin}</strong> para liberar o acesso.
        </div>
      </motion.div>
    </div>
  );
};
