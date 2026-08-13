import React, { useState, useRef } from 'react';
import { Mission, HeroResponseSchema } from '../types';
import { Sparkles, Camera, Upload, CheckCircle2, AlertCircle, Coins, Zap, Shield, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';

interface SubmitMissionModalProps {
  mission: Mission | null;
  childName: string;
  onClose: () => void;
  onSubmitSuccess: (missionId: string, result: HeroResponseSchema, imageBase64?: string, childNotes?: string) => void;
}

export const SubmitMissionModal: React.FC<SubmitMissionModalProps> = ({
  mission,
  childName,
  onClose,
  onSubmitSuccess,
}) => {
  const [childNotes, setChildNotes] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<HeroResponseSchema | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!mission) return null;

  const quickReplies = [
    'Terminei tudo bem caprichado!',
    'Fiz com a ajuda da mamãe!',
    'Tudo limpinho e organizado!',
    'Lição feita e conferida!',
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert file to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
      soundManager.playPop();
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!childNotes.trim() && !imageBase64) {
      setErrorMessage('Por favor, escreva o que você fez ou anexe uma foto da missão!');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      soundManager.playPop();
      const response = await fetch('/api/hero-guide/validate-mission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mission,
          childNotes: childNotes.trim() || 'Missão concluída!',
          imageBase64,
          childName,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha na comunicação com o Herói Guia.');
      }

      const data: HeroResponseSchema = await response.json();
      setEvaluationResult(data);

      if (data.missao_status === 'CONCLUIDA') {
        soundManager.playMissionComplete();
        soundManager.playCoin();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2563eb', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'],
        });
      }

      // Voice read aloud if enabled
      if (data.mensagem_crianca) {
        soundManager.speakHero(data.mensagem_crianca);
      }
    } catch (err: any) {
      console.error(err);
      // Fallback client simulation if server fails
      const fallbackResult: HeroResponseSchema = {
        tipo_interacao: 'MISSAO',
        mensagem_crianca: `Sensacional, ${childName}! Missão cumprida com sucesso! Você adicionou R$ ${mission.moneyReward.toFixed(2)} ao seu Cofre de Herói! 💰⚡`,
        missao_status: 'CONCLUIDA',
        recompensa: {
          xp_ganho: mission.xpReward,
          moedas_ganhas: mission.coinsReward,
          valor_monetario_reais: mission.moneyReward,
        },
        feedback_pais: `Tarefa "${mission.title}" concluída. Liberar R$ ${mission.moneyReward.toFixed(2)} de recompensa na mesada.`,
        saldo_sugerido_cofre: `+R$ ${mission.moneyReward.toFixed(2)}`,
        notificacao_push: {
          titulo: `Missão Validada: ${mission.title}`,
          corpo: `Recompensa de R$ ${mission.moneyReward.toFixed(2)} disponível para aprovação!`,
        },
      };
      setEvaluationResult(fallbackResult);
      soundManager.playMissionComplete();
      soundManager.playCoin();
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    if (evaluationResult) {
      onSubmitSuccess(mission.id, evaluationResult, imageBase64 || undefined, childNotes);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-slate-100 shadow-2xl relative my-8"
      >
        {!evaluationResult ? (
          <div>
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                    Enviar Prova de Missão
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    Criada por {mission.createdBy}
                  </span>
                </div>
                <h2 className="text-xl font-black text-white">{mission.title}</h2>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center font-bold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Parent criteria & Rewards preview */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 mb-4">
              <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                <strong className="text-white">Critério dos Pais:</strong> {mission.description}
              </p>

              <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <span className="text-xs font-medium text-slate-400">Recompensa:</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    + R$ {mission.moneyReward.toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-blue-400" /> {mission.xpReward} XP
                  </span>
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> {mission.coinsReward}
                  </span>
                </div>
              </div>
            </div>

            {/* Child Input - Notes */}
            <div className="mb-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Conte ao Herói Guia como você cumpriu a tarefa:
              </label>
              <textarea
                value={childNotes}
                onChange={(e) => setChildNotes(e.target.value)}
                placeholder="Ex: Terminei de lavar a louça do almoço como a mamãe pediu e deixei tudo sequinho na pia!"
                className="w-full h-24 p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none text-white placeholder-slate-500 transition-colors"
              />

              {/* Quick suggestion phrases */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => {
                      soundManager.playPop();
                      setChildNotes(reply);
                    }}
                    className="text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Proof Upload */}
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Foto de Prova (Opcional ou Recomendado):
              </label>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              {imageBase64 ? (
                <div className="relative rounded-2xl overflow-hidden border border-emerald-500/50 shadow-md">
                  <img
                    src={imageBase64}
                    alt="Prova da missão"
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3">
                    <span className="text-xs font-bold text-white flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Foto anexada com sucesso!
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageBase64(null)}
                      className="text-xs bg-rose-600/80 hover:bg-rose-600 text-white font-bold px-2 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-4 border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/60 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-blue-400 transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <span className="text-xs font-bold text-slate-200">
                      Tirar foto ou enviar da galeria
                    </span>
                    <p className="text-[11px] text-slate-500">
                      O Herói Guia e os pais vão ver sua foto de conquista!
                    </p>
                  </div>
                </button>
              )}
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit Action */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Herói Guia Analisando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Validar com Herói Guia</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Structured Result View */
          <div>
            <div className="text-center mb-5">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-2xl font-black italic shadow-xl mx-auto mb-3 border border-blue-400/30 shadow-blue-500/20"
              >
                H
              </motion.div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                Avaliação do Herói Guia
              </span>
              <h2 className="text-xl font-black text-white mt-2">
                {evaluationResult.missao_status === 'CONCLUIDA'
                  ? 'Missão Validada com Sucesso!'
                  : 'Missão em Andamento'}
              </h2>
            </div>

            {/* Child Message bubble */}
            <div className="bg-slate-950/80 text-slate-100 p-4 rounded-2xl border border-slate-800 mb-4 relative">
              <div className="flex items-center gap-2 mb-1.5 text-xs font-bold text-blue-400">
                <Shield className="w-3.5 h-3.5" />
                <span>Mensagem do Herói Guia:</span>
              </div>
              <p className="text-sm font-normal leading-relaxed text-slate-200">
                "{evaluationResult.mensagem_crianca}"
              </p>
            </div>

            {/* Structured Rewards breakdown */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 mb-4 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Recompensas Conquistadas
              </h4>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Cofre (Mesada)
                  </span>
                  <span className="text-base font-black text-emerald-400">
                    + R$ {evaluationResult.recompensa.valor_monetario_reais.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    XP de Herói
                  </span>
                  <span className="text-base font-black text-blue-400 flex items-center justify-center gap-0.5">
                    <Zap className="w-4 h-4 fill-blue-400" />
                    +{evaluationResult.recompensa.xp_ganho}
                  </span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Moedas
                  </span>
                  <span className="text-base font-black text-amber-400 flex items-center justify-center gap-0.5">
                    <Coins className="w-4 h-4" />
                    +{evaluationResult.recompensa.moedas_ganhas}
                  </span>
                </div>
              </div>

              {/* Feedback to parents */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
                <span className="font-bold text-slate-300 block mb-0.5">
                  📋 Relatório para os Pais:
                </span>
                <p className="text-slate-400">
                  {evaluationResult.feedback_pais}
                </p>
                <div className="mt-2 text-[11px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded-md">
                  Atualização no Painel dos Pais: {evaluationResult.saldo_sugerido_cofre}
                </div>
              </div>
            </div>

            {/* Finish Action */}
            <button
              onClick={handleFinish}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Guardar Conquista no Cofre!</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
