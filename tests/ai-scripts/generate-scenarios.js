"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNegativeScenarios = getNegativeScenarios;
const openai_1 = __importDefault(require("openai"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const openai = process.env.OPENAI_API_KEY
    ? new openai_1.default({ apiKey: process.env.OPENAI_API_KEY })
    : null;
const fallbackScenarios = {
    scenarios: [
        { scenario: 'email invalido', payload: { name: 'Ana', email: 'ana-email', password: 'Senha123!', cpf: '12345678901' } },
        { scenario: 'nome vazio', payload: { name: '', email: 'ana@test.com', password: 'Senha123!', cpf: '12345678901' } },
        { scenario: 'cpf ausente', payload: { name: 'Ana', email: 'ana@test.com', password: 'Senha123!' } },
        { scenario: 'senha ausente', payload: { name: 'Ana', email: 'ana@test.com', cpf: '12345678901' } },
        { scenario: 'email ausente', payload: { name: 'Ana', password: 'Senha123!', cpf: '12345678901' } },
    ],
};
async function getNegativeScenarios() {
    const prompt = `
    Como um QA Engineer especializado em segurança de Fintechs, gere um JSON com uma lista de 5 cenários de teste NEGATIVOS para uma rota de cadastro de usuário.
    Os campos são: name, email, password, cpf.
    Foque em: CPFs matematicamente inválidos, nomes vazios e formatos de email errados.
    Retorne apenas o JSON no formato: [{"scenario": "string", "payload": {}}]
  `;
    if (!openai) {
        return fallbackScenarios;
    }
    try {
        const completion = await openai.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "gpt-3.5-turbo",
            response_format: { type: "json_object" }
        });
        return JSON.parse(completion.choices[0].message.content);
    }
    catch {
        return fallbackScenarios;
    }
}
