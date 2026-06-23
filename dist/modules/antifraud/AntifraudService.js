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
    if (!openai) {
        const isHighRisk = data.amount > 5000 || data.historyCount < 2;
        return {
            decision: isHighRisk ? 'BLOCK' : 'APPROVE',
            reason: isHighRisk
                ? 'Transação suspensa pela regra local de segurança; OpenAI não configurado no ambiente.'
                : 'OpenAI não configurado; fallback local de segurança aprovado.',
            score: isHighRisk ? 85 : 45
        };
    }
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
