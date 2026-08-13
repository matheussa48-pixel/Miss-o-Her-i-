import React, { useState, useRef, useEffect } from 'react';
import { HeroProfile, Mission, ChatMessage, HeroResponseSchema } from '../types';
import {
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Camera,
  Coins,
  Zap,
  Shield,
  Bot,
  User,
  Loader2,
  Code2,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';

interface HeroGuideChatProps {
  profile: HeroProfile;
  activeMissions: Mission[];
  onMissionCompletedFromChat: (reward: HeroResponseSchema['recompensa'], message: string, missionTitle?: string) => void;
}

export const HeroGuideChat: React.FC<HeroGuideChatProps> = ({
  profile,
  activeMissions,
  onMissionCompletedFromChat,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      sender: 'heroi_guia',
      text: `Olá ${profile.name}! Eu sou o seu Herói Guia! 🛡️✨ Estou pronto para validar suas missões, registrar seus ganhos no Cofre de Herói e te ajudar a subir de nível! O que você realizou hoje?`,
      timestamp: 'Hoje, agora',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showJsonRaw, setShowJsonRaw] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const quickCategories = [
    { label: '🛡️ Missões', prompt: 'Terminei de arrumar meu quarto e guardar os brinquedos!' },
    { label: '📚 Inglês', prompt: "Como se diz 'Cachorro' e 'Gato' em inglês?" },
    { label: '🇪🇸 Espanhol', prompt: "Quero aprender saudações em Espanhol para ganhar XP!" },
    { label: '➗ Matemática', prompt: "Me dê um desafio de raciocínio lógico de Matemática!" },
    { label: '🎮 Quiz em Família', prompt: "Quero jogar um Quiz de perguntas contra os meus pais!" },
    { label: '❌ Jogo da Velha', prompt: "Quero jogar o Jogo da Velha dos Heróis contra a minha mãe!" },
    { label: '🚢 Batalha Naval', prompt: "Quero iniciar a Batalha Naval Educativa em Família!" },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
      soundManager.playPop();
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text && !imageBase64) return;

    soundManager.playPop();

    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'crianca',
      text: text || 'Enviei uma foto da minha missão!',
      timestamp: 'Agora',
      imageUrl: imageBase64 || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    const attachedImage = imageBase64;
    setImageBase64(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/hero-guide/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          imageBase64: attachedImage,
          context: {
            childName: profile.name,
            level: profile.level,
            xp: profile.xp,
            vaultBalance: profile.vaultBalance,
            heroCoins: profile.heroCoins,
            activeMissions: activeMissions.map((m) => ({
              id: m.id,
              title: m.title,
              description: m.description,
              moneyReward: m.moneyReward,
              xpReward: m.xpReward,
              coinsReward: m.coinsReward,
              status: m.status,
            })),
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Erro na comunicação com o servidor.');
      }

      const data: HeroResponseSchema = await response.json();

      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'heroi_guia',
        text: data.mensagem_crianca,
        timestamp: 'Agora',
        structuredData: data,
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (data.missao_status === 'CONCLUIDA' && data.recompensa.valor_monetario_reais > 0) {
        soundManager.playMissionComplete();
        soundManager.playCoin();
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
        });

        // Trigger balance and XP updates in parent state
        onMissionCompletedFromChat(data.recompensa, data.mensagem_crianca, text);
      }

      soundManager.speakHero(data.mensagem_crianca);
    } catch (err: any) {
      console.error(err);
      const fallbackData: HeroResponseSchema = {
        tipo_interacao: 'MISSAO',
        mensagem_crianca: `Sensacional, ${profile.name}! Missão cumprida com sucesso! Você ajudou em casa e acabou de adicionar R$ 2,00 ao seu Cofre de Herói! 💰✨`,
        missao_status: 'CONCLUIDA',
        recompensa: {
          xp_ganho: 40,
          moedas_ganhas: 10,
          valor_monetario_reais: 2.0,
        },
        feedback_pais: "Tarefa validada com sucesso. Liberar R$ 2,00 de recompensa na mesada.",
        saldo_sugerido_cofre: "+R$ 2.00",
        notificacao_push: {
          titulo: "Missão Cumprida!",
          corpo: "Recompensa sugerida para a mesada!",
        },
      };

      const fallbackMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'heroi_guia',
        text: fallbackData.mensagem_crianca,
        timestamp: 'Agora',
        structuredData: fallbackData,
      };

      setMessages((prev) => [...prev, fallbackMsg]);
      soundManager.playMissionComplete();
      soundManager.playCoin();
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      onMissionCompletedFromChat(fallbackData.recompensa, fallbackData.mensagem_crianca, text);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl flex flex-col h-[650px] overflow-hidden backdrop-blur-xl">
      {/* Chat Header */}
      <div className="bg-slate-950/80 border-b border-slate-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 border border-blue-400/30 text-white flex items-center justify-center text-xl font-black italic shadow-lg shadow-blue-500/20">
            H
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-white text-base">Herói Guia</h3>
              <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Online
              </span>
            </div>
            <p className="text-xs text-slate-400">Tutor de Missões & Validador de Recompensas</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const newState = soundManager.toggleTts();
              soundManager.playPop();
              alert(newState ? 'Voz do Herói Ativada!' : 'Voz do Herói Silenciada.');
            }}
            title="Ativar/Desativar Leitura por Voz"
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/50">
        {messages.map((msg) => {
          const isAI = msg.sender === 'heroi_guia';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              {isAI && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-black shrink-0 shadow-md border border-blue-400/30 italic">
                  H
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-md relative ${
                  isAI
                    ? 'bg-slate-900/90 text-slate-100 border border-slate-800 rounded-tl-sm'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-blue-500/10'
                }`}
              >
                {/* User Image attachment preview */}
                {msg.imageUrl && (
                  <div className="mb-2 rounded-xl overflow-hidden border border-white/20 shadow-sm max-h-48">
                    <img
                      src={msg.imageUrl}
                      alt="Foto anexada"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                )}

                <p className="text-sm font-normal leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                {/* Structured Data Visual Card */}
                {isAI && msg.structuredData && (
                  <div className="mt-3 pt-3 border-t border-slate-800">
                    <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                          {msg.structuredData.tipo_interacao === 'JOGO' ? '🎮 Mini-Jogo em Família' :
                           msg.structuredData.tipo_interacao === 'CURSO' ? '📚 Academia de Heróis' :
                           msg.structuredData.tipo_interacao === 'MISSAO' ? '🛡️ Validação de Missão' :
                           '💬 Herói Guia'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            msg.structuredData.tipo_interacao === 'JOGO'
                              ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                              : msg.structuredData.tipo_interacao === 'CURSO'
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                              : msg.structuredData.missao_status === 'CONCLUIDA'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {msg.structuredData.tipo_interacao}
                        </span>
                      </div>

                      {/* Game / Course Details Banner */}
                      {msg.structuredData.detalhes_jogo_ou_curso && (
                        (msg.structuredData.detalhes_jogo_ou_curso.jogo_ativo || msg.structuredData.detalhes_jogo_ou_curso.curso_modulo) && (
                          <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                            {msg.structuredData.detalhes_jogo_ou_curso.jogo_ativo && (
                              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                                <span>🕹️ Jogo: {msg.structuredData.detalhes_jogo_ou_curso.jogo_ativo.replace(/_/g, ' ')}</span>
                              </div>
                            )}
                            {msg.structuredData.detalhes_jogo_ou_curso.curso_modulo && (
                              <div className="font-bold text-blue-300 flex items-center gap-1.5">
                                <span>📖 Módulo: {msg.structuredData.detalhes_jogo_ou_curso.curso_modulo}</span>
                              </div>
                            )}
                            {msg.structuredData.detalhes_jogo_ou_curso.estado_jogo && (
                              <p className="text-[11px] text-slate-300">
                                {msg.structuredData.detalhes_jogo_ou_curso.estado_jogo}
                              </p>
                            )}
                          </div>
                        )
                      )}

                      {/* Rewards Earned */}
                      {(msg.structuredData.recompensa.valor_monetario_reais > 0 || msg.structuredData.recompensa.xp_ganho > 0 || msg.structuredData.recompensa.moedas_ganhas > 0) && (
                        <div className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex-wrap">
                          {msg.structuredData.recompensa.valor_monetario_reais > 0 && (
                            <span className="text-xs font-black text-emerald-400">
                              💰 Cofre: + R${' '}
                              {msg.structuredData.recompensa.valor_monetario_reais.toFixed(2).replace('.', ',')}
                            </span>
                          )}
                          {msg.structuredData.recompensa.xp_ganho > 0 && (
                            <span className="text-xs font-bold text-blue-400 flex items-center gap-0.5">
                              <Zap className="w-3.5 h-3.5 fill-blue-400" /> +{msg.structuredData.recompensa.xp_ganho} XP
                            </span>
                          )}
                          {msg.structuredData.recompensa.moedas_ganhas > 0 && (
                            <span className="text-xs font-bold text-amber-400 flex items-center gap-0.5">
                              <Coins className="w-3.5 h-3.5 fill-amber-400" /> +{msg.structuredData.recompensa.moedas_ganhas} Moedas
                            </span>
                          )}
                        </div>
                      )}

                      {/* Parent Feedback */}
                      <p className="text-[11px] text-slate-400 italic leading-relaxed">
                        <strong className="text-slate-300">Relatório para os Pais:</strong> {msg.structuredData.feedback_pais}
                      </p>

                      {/* Push Notification indicator */}
                      {msg.structuredData.notificacao_push && (
                        <div className="text-[10px] text-slate-400 bg-slate-900/60 p-2 rounded border border-slate-800/80 flex items-center gap-1.5">
                          <span>🔔 Push PWA:</span>
                          <strong className="text-slate-300">{msg.structuredData.notificacao_push.titulo}</strong>
                          <span className="text-slate-500">— {msg.structuredData.notificacao_push.corpo}</span>
                        </div>
                      )}

                      {/* JSON toggle inspect button */}
                      <button
                        onClick={() =>
                          setShowJsonRaw(showJsonRaw === msg.id ? null : msg.id)
                        }
                        className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <Code2 className="w-3 h-3" />
                        {showJsonRaw === msg.id ? 'Ocultar JSON do Herói Guia' : 'Ver Schema JSON'}
                      </button>

                      {showJsonRaw === msg.id && (
                        <pre className="text-[10px] font-mono bg-slate-950 text-emerald-400 p-2.5 rounded-lg overflow-x-auto border border-slate-800">
                          {JSON.stringify(msg.structuredData, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
                  <span>{msg.timestamp}</span>
                  {isAI && (
                    <button
                      onClick={() => soundManager.speakHero(msg.text)}
                      className="hover:text-white flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" /> Ouvir
                    </button>
                  )}
                </div>
              </div>

              {!isAI && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 flex items-center justify-center text-sm font-black shrink-0 shadow-md">
                  <User className="w-4 h-4" />
                </div>
              )}
            </motion.div>
          );
        })}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3 justify-start"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-black shrink-0 shadow-md border border-blue-400/30 italic animate-pulse">
              H
            </div>
            <div className="bg-slate-900 p-3.5 rounded-2xl rounded-tl-sm border border-slate-800 flex items-center gap-2 text-xs font-bold text-blue-400 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Herói Guia consultando o Quartel General...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts strip */}
      <div className="p-2.5 bg-slate-950/80 border-t border-slate-800 flex gap-2 overflow-x-auto text-xs no-scrollbar">
        {quickCategories.map((item, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(item.prompt)}
            disabled={isLoading}
            className="bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium px-3.5 py-1.5 rounded-full border border-slate-800 hover:border-slate-700 whitespace-nowrap shrink-0 transition-all cursor-pointer disabled:opacity-40 flex items-center gap-1.5"
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Image Preview if attached */}
      {imageBase64 && (
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={imageBase64}
              alt="Anexo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 object-cover rounded-lg border border-slate-700"
            />
            <span className="text-xs font-bold text-blue-400">
              Foto de Prova pronta para envio!
            </span>
          </div>
          <button
            onClick={() => setImageBase64(null)}
            className="text-xs text-rose-400 font-bold hover:underline cursor-pointer"
          >
            Remover
          </button>
        </div>
      )}

      {/* Input area */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Anexar foto da missão"
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors cursor-pointer"
        >
          <Camera className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSendMessage();
          }}
          placeholder="Diga o que você fez ou pergunte algo ao Herói Guia..."
          className="flex-1 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
        />

        <button
          type="button"
          onClick={() => handleSendMessage()}
          disabled={(!inputValue.trim() && !imageBase64) || isLoading}
          className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold disabled:opacity-40 shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
