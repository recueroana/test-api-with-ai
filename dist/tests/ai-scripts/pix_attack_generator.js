"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAIPixAttack = runAIPixAttack;
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const analyzer_1 = require("@/shared/utils/analyzer");
async function runAIPixAttack(token) {
    // Pedimos para a IA gerar ataques específicos para PIX
    const prompt = "Gere 3 payloads JSON para a rota /pix/transfer. 1: Valor negativo. 2: Valor astronômico (bilhões). 3: Valor com SQL Injection no CPF.";
    // (Simulando a chamada que já configuramos no analyzeTestFailure)
    const attackPayloads = [
        { scenario: "Valor Negativo", data: { receiverCpf: '99988877766', amount: -500 } },
        { scenario: "Exploit de Limite", data: { receiverCpf: '99988877766', amount: 9999999999 } }
    ];
    for (const attack of attackPayloads) {
        const res = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${token}`)
            .send(attack.data);
        // Se o status for 201 (sucesso), temos uma falha crítica de segurança!
        if (res.status === 201) {
            const analysis = await (0, analyzer_1.analyzeTestFailure)('/pix/transfer', attack.data, "VULNERABILIDADE: O sistema aceitou o ataque!");
            console.error("ALERTA DE SEGURANÇA IA:", analysis);
        }
        else {
            console.log(`IA confirmou bloqueio para: ${attack.scenario}`);
        }
    }
}
