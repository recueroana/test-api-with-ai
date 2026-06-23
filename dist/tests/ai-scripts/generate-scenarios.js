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
        { scenario: 'missing email', payload: { name: 'Ana', password: 'Senha123!', cpf: '12345678901' } },
        { scenario: 'missing name', payload: { email: 'ana@test.com', password: 'Senha123!', cpf: '12345678901' } },
        { scenario: 'missing cpf', payload: { name: 'Ana', email: 'ana@test.com', password: 'Senha123!' } },
        { scenario: 'missing password', payload: { name: 'Ana', email: 'ana@test.com', cpf: '12345678901' } },
        { scenario: 'all fields empty strings', payload: { name: '', email: '', password: '', cpf: '' } },
    ],
};
async function getNegativeScenarios() {
    const prompt = `
    Como um QA Engineer especializado em segurança de Fintechs, gere um JSON com uma lista de 5 cenários de teste NEGATIVOS para uma rota de cadastro de usuário.
    Os campos são: name, email, password, cpf.
    IMPORTANTE: Gere cenários que testam campos faltando completamente (undefined/null/não enviado), não apenas valores inválidos.
    Exemplos: missing email, missing name, missing password, missing cpf, all fields empty.
    Retorne apenas um JSON válido no formato: {"scenarios": [{"scenario": "string descritivo", "payload": {}}, ...]}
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
