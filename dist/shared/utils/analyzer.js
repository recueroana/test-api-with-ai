"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeTestFailure = analyzeTestFailure;
const openai_1 = __importDefault(require("openai"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const openai = process.env.OPENAI_API_KEY
    ? new openai_1.default({ apiKey: process.env.OPENAI_API_KEY })
    : null;
async function analyzeTestFailure(endpoint, payload, errorResponse) {
    const prompt = `
    Você é um Especialista em Segurança de Fintechs (DevSecOps).
    Analise a seguinte falha de API:
    
    Endpoint: ${endpoint}
    Payload Enviado: ${JSON.stringify(payload)}
    Resposta de Erro: ${JSON.stringify(errorResponse)}

    Responda em formato JSON com:
    1. "vulnerability_score": (0 a 10) - Quão perigoso é esse erro expor dados internos?
    2. "analysis": Breve explicação se a mensagem de erro é muito detalhada (Verbose Error).
    3. "fix_suggestion": Como melhorar o código para ser mais seguro.
  `;
    if (!openai) {
        return {
            vulnerability_score: 2,
            analysis: 'OpenAI desabilitado no ambiente de teste; usando analise local segura.',
            fix_suggestion: 'Mantenha mensagens de erro genericas e sem detalhes internos.',
        };
    }
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        });
        return JSON.parse(response.choices[0].message.content);
    }
    catch (error) {
        console.error("Erro ao contatar OpenAI para análise:", error);
        return {
            vulnerability_score: 2,
            analysis: 'Falha temporaria ao consultar IA; fallback local aplicado.',
            fix_suggestion: 'Mantenha monitoramento de falhas de autenticacao sem expor stack traces.',
        };
    }
}
