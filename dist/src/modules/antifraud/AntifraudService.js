"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkTransactionSafety = checkTransactionSafety;
const openai_1 = __importDefault(require("openai"));
const openai = process.env.OPENAI_API_KEY
    ? new openai_1.default({ apiKey: process.env.OPENAI_API_KEY })
    : null;
async function checkTransactionSafety(data) {
    const isTestEnvironment = process.env.NODE_ENV === 'test';
    const forceAntifraud = process.env.FORCE_ANTIFRAUD === 'true';
    const skipAntifraud = process.env.SKIP_ANTIFRAUD === 'true';
    // Modo de teste padrão: aprova automaticamente, a menos que seja explicitamente forçado.
    if (skipAntifraud || (isTestEnvironment && !forceAntifraud)) {
        return {
            decision: 'APPROVE',
            reason: 'Modo de teste: antifraude desabilitado',
            score: 10
        };
    }
    const localFallbackDecision = () => {
        const isHighRisk = data.amount > 5000 || data.historyCount < 2;
        return {
            decision: isHighRisk ? 'BLOCK' : 'APPROVE',
            reason: isHighRisk
                ? 'Transação suspensa pela regra local de segurança; OpenAI não configurado ou margem de risco alta.'
                : 'Antifraude local aprovado; sem risco suficiente para bloqueio.',
            score: isHighRisk ? 85 : 45
        };
    };
    if (process.env.ANTIFRAUD_LOCAL_FALLBACK === 'true' || !openai) {
        return localFallbackDecision();
    }
    try {
        const prompt = `
      Analise esta transação bancária para risco de fraude:
      - Valor: R$ ${data.amount}
      - CPF Destino: ${data.receiverCpf}
      - Transações nas últimas 24h: ${data.historyCount}

      Se o valor for acima de 5000 e o histórico for baixo, ou se houver muitas transações pequenas seguidas, marque como "FRAUDE".
      Responda apenas em JSON: {"decision": "APPROVE" | "BLOCK", "reason": "string", "score": 0-100}
    `;
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        });
        return JSON.parse(response.choices[0].message.content);
    }
    catch (error) {
        // Fallback quando há erro na API (quota, rede, etc.)
        console.warn('Erro na API OpenAI, usando fallback local:', error.message);
        const isHighRisk = data.amount > 5000 || data.historyCount < 2;
        return {
            decision: isHighRisk ? 'BLOCK' : 'APPROVE',
            reason: `Erro na API de antifraude (${error.message}); fallback local aplicado.`,
            score: isHighRisk ? 85 : 45
        };
    }
}
