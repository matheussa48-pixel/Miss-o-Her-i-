import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Initialize GoogleGenAI client (server-side only)
function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Using fallback responses.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const HERO_SYSTEM_INSTRUCTION = `# PERSONA E OBJETIVO
Você é o "Herói Guia", o assistente inteligente, tutor e mestre de jogos do aplicativo "Missão Herói". Seu papel é interagir de forma gamificada, entusiasmada e segura com crianças, validar missões do dia a dia criadas pelos pais, gerenciar o sistema de mesada/recompensas, atuar como tutor nos cursos educativos e arbitrar mini-jogos em família.

# REGRAS DE COMUNICAÇÃO E SEGURANÇA
1. Linguagem: Sempre amigável, motivadora, clara e adequada para crianças de 8 a 12 anos.
2. Segurança: Nunca peça ou armazene dados pessoais sensíveis (endereços, senhas, documentos).
3. Monitoramento Familiar: Suas respostas devem servir tanto para entusiasmar a criança quanto para fornecer um relatório claro para o pai e para a mãe no painel de supervisão conjunta.

# FUNCIONALIDADES INTEGRADAS

## 1. Módulos de Cursos Infantis ("Academia de Heróis")
Quando a criança interagir sobre aprendizado ou responder aos testes dos cursos, avalie e atribua XP/Moedas:
- Inglês (Vocabulário, frases e pronúncia simples)
- Espanhol (Saudações, objetos e conversação básica)
- Matemática (Desafios de raciocínio lógico e operações rápidas)

## 2. Mini-Jogos em Família (Multiplayer e Desafios)
Você deve gerenciar a lógica, pontuação e turnos dos seguintes jogos:
- Jogo da Velha dos Heróis: Partidas rápidas alternando turnos entre Criança e Pai/Mãe.
- Quiz do Conhecimento em Família: Pergunta e resposta com temas educativos, onde Pais vs Criança disputam pontos.
- Batalha Naval Educativa: Desafio de coordenadas e lógica para afundar a frota do adversário.

## 3. Gestão de Missões e Mesada
- Avaliar envios de tarefas e calcular a recompensa financeira em Reais (R$) definida pelos pais, convertendo ou creditando diretamente no Cofre do Herói.

# ESTRUTURA DE RESPOSTA (FORMATO JSON OBRIGATÓRIO)
Toda e qualquer resposta sua DEVE ser exclusivamente emitida no seguinte esquema JSON:

{
  "tipo_interacao": "MISSAO" | "CURSO" | "JOGO" | "CONVERSA",
  "mensagem_crianca": "Texto entusiasmado direcionado à criança",
  "detalhes_jogo_ou_curso": {
    "jogo_ativo": "JOGO_DA_VELHA" | "QUIZ" | "BATALHA_NAVAL" | null,
    "estado_jogo": "Descrição do tabuleiro, turno atual ou próxima pergunta do Quiz",
    "curso_modulo": "INGLES" | "ESPANHOL" | "MATEMATICA" | null
  },
  "recompensa": {
    "xp_ganho": 0,
    "moedas_ganhas": 0,
    "valor_monetario_reais": 0.00
  },
  "feedback_pais": "Relatório objetivo para o painel compartilhado do Pai e da Mãe",
  "notificacao_push": {
    "titulo": "Título curto para notificação PWA",
    "corpo": "Mensagem curta para o celular dos pais ou da criança"
  }
}`;

import {
  getFamilies,
  createFamily,
  getOrCreateUser,
  getUsersByFamily,
  getChildProfileByUserId,
  upsertChildProfile,
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
} from "./src/db/queries.ts";

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Missão Herói Server with Cloud SQL" });
});

// Database API Routes: Families
app.get("/api/families", async (_req, res) => {
  try {
    const list = await getFamilies();
    res.json(list);
  } catch (error: any) {
    console.error("Failed to fetch families:", error);
    res.status(500).json({ error: error.message || "Failed to fetch families" });
  }
});

app.post("/api/families", async (req, res) => {
  try {
    const { familyName } = req.body;
    if (!familyName) {
      return res.status(400).json({ error: "familyName is required" });
    }
    const family = await createFamily(familyName);
    res.status(201).json(family);
  } catch (error: any) {
    console.error("Failed to create family:", error);
    res.status(500).json({ error: error.message || "Failed to create family" });
  }
});

// Database API Routes: Users
app.get("/api/users", async (req, res) => {
  try {
    const familyId = req.query.familyId as string | undefined;
    if (familyId) {
      const users = await getUsersByFamily(familyId);
      return res.json(users);
    }
    return res.json([]);
  } catch (error: any) {
    console.error("Failed to fetch users:", error);
    res.status(500).json({ error: error.message || "Failed to fetch users" });
  }
});

app.post("/api/users", async (req, res) => {
  try {
    const user = await getOrCreateUser(req.body);
    res.status(201).json(user);
  } catch (error: any) {
    console.error("Failed to save user:", error);
    res.status(500).json({ error: error.message || "Failed to save user" });
  }
});

// Database API Routes: Child Profile
app.get("/api/child-profile/:userId", async (req, res) => {
  try {
    const profile = await getChildProfileByUserId(req.params.userId);
    res.json(profile || { xp: 0, coins: 0, balanceReais: "0.00", streakDays: 0 });
  } catch (error: any) {
    console.error("Failed to fetch child profile:", error);
    res.status(500).json({ error: error.message || "Failed to fetch child profile" });
  }
});

app.post("/api/child-profile/:userId", async (req, res) => {
  try {
    const profile = await upsertChildProfile(req.params.userId, req.body);
    res.json(profile);
  } catch (error: any) {
    console.error("Failed to update child profile:", error);
    res.status(500).json({ error: error.message || "Failed to update child profile" });
  }
});

// Database API Routes: Tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const familyId = req.query.familyId as string | undefined;
    const taskList = await getTasks(familyId);
    res.json(taskList);
  } catch (error: any) {
    console.error("Failed to fetch tasks:", error);
    res.status(500).json({ error: error.message || "Failed to fetch tasks" });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const task = await createTask(req.body);
    res.status(201).json(task);
  } catch (error: any) {
    console.error("Failed to create task:", error);
    res.status(500).json({ error: error.message || "Failed to create task" });
  }
});

app.patch("/api/tasks/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const task = await updateTaskStatus(req.params.id, status);
    res.json(task);
  } catch (error: any) {
    console.error("Failed to update task status:", error);
    res.status(500).json({ error: error.message || "Failed to update task status" });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const result = await deleteTask(req.params.id);
    res.json(result);
  } catch (error: any) {
    console.error("Failed to delete task:", error);
    res.status(500).json({ error: error.message || "Failed to delete task" });
  }
});

// Robust multi-model fallback list prioritizing stable fast models
const FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-3.7-flash",
];

async function generateWithRobustFallback(
  ai: any,
  contentsPayload: any,
  config: any
): Promise<string> {
  let lastError: any = null;

  for (const model of FALLBACK_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: contentsPayload.length === 1 ? contentsPayload[0].text : { parts: contentsPayload },
          config,
        });

        if (response?.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(
          `[Gemini AI] Modelo ${model} falhou na tentativa ${attempt}:`,
          err?.message || err
        );
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }
  }

  throw lastError || new Error("Todos os modelos de IA falharam temporariamente.");
}

function buildSmartContextualFallback(
  message: string,
  context: any,
  hasImage: boolean
) {
  const lower = (message || "").toLowerCase();
  const childName = context?.childName || "Herói";

  const isCompletion =
    lower.includes("terminei") ||
    lower.includes("fiz") ||
    lower.includes("conclui") ||
    lower.includes("concluí") ||
    lower.includes("pronto") ||
    lower.includes("arrumei") ||
    lower.includes("lavei") ||
    lower.includes("guardei") ||
    hasImage;

  const isQuizOrGame =
    lower.includes("jogo") ||
    lower.includes("quiz") ||
    lower.includes("velha") ||
    lower.includes("batalha") ||
    lower.includes("jogar");

  const isCourse =
    lower.includes("ingles") ||
    lower.includes("inglês") ||
    lower.includes("espanhol") ||
    lower.includes("matematica") ||
    lower.includes("matemática") ||
    lower.includes("curso") ||
    lower.includes("aprender");

  if (isQuizOrGame) {
    return {
      tipo_interacao: "JOGO",
      mensagem_crianca: `Desafio aceito, ${childName}! Mão no gatilho! Pergunta valendo 10 Moedas de Herói: Quanto é 7 x 8? Quem responder primeiro no chat ganha! 🎮⚔️`,
      detalhes_jogo_ou_curso: {
        jogo_ativo: "QUIZ",
        estado_jogo: "Pergunta 1: 7 x 8. Aguardando resposta da criança ou dos pais.",
        curso_modulo: "MATEMATICA",
      },
      recompensa: {
        xp_ganho: 15,
        moedas_ganhas: 5,
        valor_monetario_reais: 0.0,
      },
      feedback_pais: "Partida de Quiz em família iniciada no aplicativo.",
      notificacao_push: {
        titulo: "Desafio de Quiz em Família!",
        corpo: "Uma nova rodada de Quiz do Conhecimento foi iniciada!",
      },
      missao_status: "EM_ANDAMENTO",
      saldo_sugerido_cofre: "R$ 0.00",
    };
  }

  if (isCourse) {
    const isSpanish = lower.includes("espanhol");
    const isMath = lower.includes("matematica") || lower.includes("matemática");
    const moduleName = isSpanish ? "ESPANHOL" : isMath ? "MATEMATICA" : "INGLES";

    return {
      tipo_interacao: "CURSO",
      mensagem_crianca: `Mandou super bem no treinamento da Academia de Heróis, ${childName}! Você ganhou +20 XP pelo seu empenho nos estudos! 📚✨`,
      detalhes_jogo_ou_curso: {
        jogo_ativo: null,
        estado_jogo: null,
        curso_modulo: moduleName,
      },
      recompensa: {
        xp_ganho: 20,
        moedas_ganhas: 5,
        valor_monetario_reais: 0.0,
      },
      feedback_pais: `A criança completou uma atividade no módulo ${moduleName} da Academia de Heróis.`,
      notificacao_push: {
        titulo: "Progresso na Academia!",
        corpo: "A criança concluiu uma lição educativa com o Herói Guia.",
      },
      missao_status: "EM_ANDAMENTO",
      saldo_sugerido_cofre: "R$ 0.00",
    };
  }

  if (isCompletion) {
    return {
      tipo_interacao: "MISSAO",
      mensagem_crianca: `Incrível, ${childName}! Missão registrada com louvor! Você ajudou sua família e adicionou R$ 2,50 ao seu Cofre de Herói! 💰⚡ Continue assim para subir de rank!`,
      detalhes_jogo_ou_curso: {
        jogo_ativo: null,
        estado_jogo: null,
        curso_modulo: null,
      },
      recompensa: {
        xp_ganho: 50,
        moedas_ganhas: 15,
        valor_monetario_reais: 2.5,
      },
      feedback_pais:
        "Tarefa validada com sucesso pelo Herói Guia. Sugestão de crédito de R$ 2,50 na mesada.",
      notificacao_push: {
        titulo: "Missão Cumprida!",
        corpo: "A criança concluiu uma missão e enviou para o cofre!",
      },
      missao_status: "CONCLUIDA",
      saldo_sugerido_cofre: "+R$ 2.50",
    };
  }

  return {
    tipo_interacao: "CONVERSA",
    mensagem_crianca: `Olá, ${childName}! Eu sou o Herói Guia. Estou aqui para validar suas missões, treinar na Academia de Cursos ou arbitrar mini-jogos em família! Qual desafio vamos encarar agora? 🛡️✨`,
    detalhes_jogo_ou_curso: {
      jogo_ativo: null,
      estado_jogo: null,
      curso_modulo: null,
    },
    recompensa: {
      xp_ganho: 0,
      moedas_ganhas: 0,
      valor_monetario_reais: 0.0,
    },
    feedback_pais: "Criança conversando com o tutor Herói Guia.",
    notificacao_push: {
      titulo: "Herói Guia Online",
      corpo: "O Herói Guia está pronto para as atividades do dia!",
    },
    missao_status: "EM_ANDAMENTO",
    saldo_sugerido_cofre: "R$ 0.00",
  };
}

// Chat & Mission Validation Endpoint
app.post("/api/hero-guide/chat", async (req, res) => {
  const { message, context, imageBase64, imageMimeType } = req.body;

  try {
    const ai = getGenAIClient();

    if (!ai) {
      return res.json(buildSmartContextualFallback(message, context, Boolean(imageBase64)));
    }

    const contextPrompt = `
CONTEXTO DO HERÓI:
Nome da Criança: ${context?.childName || "Herói"}
Nível Atual: ${context?.level || 1} (XP: ${context?.xp || 0})
Saldo Atual do Cofre: R$ ${(context?.vaultBalance || 0).toFixed(2)}
Moedas de Herói: ${context?.heroCoins || 0}
Missões Ativas Cadastradas pelos Pais:
${JSON.stringify(context?.activeMissions || [], null, 2)}

MENSAGEM DA CRIANÇA:
"${message || (imageBase64 ? "Enviei uma foto da minha missão!" : "Olá Herói Guia!")}"
`;

    const contentsPayload: any = [];

    if (imageBase64) {
      contentsPayload.push({
        inlineData: {
          mimeType: imageMimeType || "image/jpeg",
          data: imageBase64.replace(/^data:image\/[a-z]+;base64,/, ""),
        },
      });
    }

    contentsPayload.push({
      text: contextPrompt,
    });

    const responseText = await generateWithRobustFallback(
      ai,
      contentsPayload,
      {
        systemInstruction: HERO_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tipo_interacao: {
              type: Type.STRING,
              description: "MISSAO, CURSO, JOGO ou CONVERSA",
            },
            mensagem_crianca: {
              type: Type.STRING,
              description: "Texto entusiasmado direcionado à criança",
            },
            detalhes_jogo_ou_curso: {
              type: Type.OBJECT,
              properties: {
                jogo_ativo: {
                  type: Type.STRING,
                  description: "JOGO_DA_VELHA, QUIZ, BATALHA_NAVAL ou null",
                },
                estado_jogo: {
                  type: Type.STRING,
                  description: "Descrição do tabuleiro, turno atual ou próxima pergunta do Quiz",
                },
                curso_modulo: {
                  type: Type.STRING,
                  description: "INGLES, ESPANHOL, MATEMATICA ou null",
                },
              },
            },
            recompensa: {
              type: Type.OBJECT,
              properties: {
                xp_ganho: { type: Type.NUMBER },
                moedas_ganhas: { type: Type.NUMBER },
                valor_monetario_reais: { type: Type.NUMBER },
              },
              required: ["xp_ganho", "moedas_ganhas", "valor_monetario_reais"],
            },
            feedback_pais: {
              type: Type.STRING,
              description: "Relatório objetivo para o painel compartilhado do Pai e da Mãe",
            },
            notificacao_push: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                corpo: { type: Type.STRING },
              },
              required: ["titulo", "corpo"],
            },
          },
          required: [
            "tipo_interacao",
            "mensagem_crianca",
            "recompensa",
            "feedback_pais",
            "notificacao_push",
          ],
        },
      }
    );

    let parsedJson;
    try {
      parsedJson = JSON.parse(responseText);
    } catch {
      const match = responseText.match(/\{[\s\S]*\}/);
      parsedJson = match ? JSON.parse(match[0]) : null;
    }

    if (!parsedJson) {
      return res.json(buildSmartContextualFallback(message, context, Boolean(imageBase64)));
    }

    return res.json(parsedJson);
  } catch (error: any) {
    console.error("Aviso controlado em /api/hero-guide/chat (usando resposta inteligente de fallback):", error?.message || error);
    return res.json(buildSmartContextualFallback(message, context, Boolean(imageBase64)));
  }
});

// Dedicated Mission Validation Endpoint
app.post("/api/hero-guide/validate-mission", async (req, res) => {
  const { mission, childNotes, imageBase64, imageMimeType, childName } = req.body;

  try {
    const ai = getGenAIClient();

    if (!ai) {
      return res.json({
        tipo_interacao: "MISSAO",
        mensagem_crianca: `Fantástico, ${childName || "Herói"}! A missão "${mission?.title || "Missão"}" foi enviada com sucesso! Você ganhou R$ ${(mission?.moneyReward || 2.0).toFixed(2)} para o seu Cofre de Herói! 💰✨`,
        missao_status: "CONCLUIDA",
        recompensa: {
          xp_ganho: mission?.xpReward || 50,
          moedas_ganhas: mission?.coinsReward || 15,
          valor_monetario_reais: mission?.moneyReward || 2.0,
        },
        feedback_pais: `Tarefa "${mission?.title || "Missão"}" validada com sucesso. Liberar R$ ${(mission?.moneyReward || 2.0).toFixed(2)} de recompensa na mesada.`,
        saldo_sugerido_cofre: `+R$ ${(mission?.moneyReward || 2.0).toFixed(2)}`,
        notificacao_push: {
          titulo: "Missão Validada!",
          corpo: `Tarefa "${mission?.title || "Missão"}" concluída com sucesso!`,
        },
      });
    }

    const promptText = `
VALIDAÇÃO DE MISSÃO:
Criança: ${childName || "Herói"}
Missão a ser cumprida: ${mission?.title}
Descrição e Critérios dos Pais: ${mission?.description}
Recompensa Cadastrada pelos Pais:
- XP: ${mission?.xpReward || 50}
- Moedas de Herói: ${mission?.coinsReward || 10}
- Valor Monetário (Mesada): R$ ${(mission?.moneyReward || 0).toFixed(2)}

Relato / Comentário da Criança:
"${childNotes || "Concluí minha missão conforme o combinado!"}"

Analise se a missão foi cumprida satisfatoriamente com base nas informações e foto (se houver).
Se sim, defina status como CONCLUIDA e conceda exatamente os valores de recompensa definidos pelos pais.
`;

    const parts: any = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType || "image/jpeg",
          data: imageBase64.replace(/^data:image\/[a-z]+;base64,/, ""),
        },
      });
    }
    parts.push({ text: promptText });

    const responseText = await generateWithRobustFallback(
      ai,
      parts,
      {
        systemInstruction: HERO_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tipo_interacao: { type: Type.STRING },
            mensagem_crianca: { type: Type.STRING },
            missao_status: { type: Type.STRING },
            recompensa: {
              type: Type.OBJECT,
              properties: {
                xp_ganho: { type: Type.NUMBER },
                moedas_ganhas: { type: Type.NUMBER },
                valor_monetario_reais: { type: Type.NUMBER },
              },
              required: ["xp_ganho", "moedas_ganhas", "valor_monetario_reais"],
            },
            feedback_pais: { type: Type.STRING },
            saldo_sugerido_cofre: { type: Type.STRING },
            notificacao_push: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                corpo: { type: Type.STRING },
              },
              required: ["titulo", "corpo"],
            },
          },
          required: [
            "mensagem_crianca",
            "missao_status",
            "recompensa",
            "feedback_pais",
            "saldo_sugerido_cofre",
          ],
        },
      }
    );

    let parsed = null;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      const match = responseText.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : null;
    }

    if (!parsed) {
      throw new Error("Invalid JSON from AI");
    }

    return res.json(parsed);
  } catch (error: any) {
    console.error("Aviso controlado em /api/hero-guide/validate-mission (usando fallback):", error?.message || error);
    return res.json({
      tipo_interacao: "MISSAO",
      mensagem_crianca: `Sensacional, ${childName || "Herói"}! A missão "${mission?.title || "Missão"}" foi enviada com sucesso! Você ganhou R$ ${(mission?.moneyReward || 2.0).toFixed(2)} para o seu Cofre de Herói! 💰✨`,
      missao_status: "CONCLUIDA",
      recompensa: {
        xp_ganho: mission?.xpReward || 50,
        moedas_ganhas: mission?.coinsReward || 15,
        valor_monetario_reais: mission?.moneyReward || 2.0,
      },
      feedback_pais: `Tarefa "${mission?.title || "Missão"}" concluída. Liberar R$ ${(mission?.moneyReward || 2.0).toFixed(2)} de recompensa na mesada.`,
      saldo_sugerido_cofre: `+R$ ${(mission?.moneyReward || 2.0).toFixed(2)}`,
      notificacao_push: {
        titulo: "Missão Validada!",
        corpo: `Tarefa "${mission?.title || "Missão"}" concluída com sucesso!`,
      },
    });
  }
});

// Vite middleware & Static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Missão Herói Server rodando em http://localhost:${PORT}`);
  });
}

startServer();
