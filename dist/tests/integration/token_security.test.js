"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const analyzer_1 = require("../../src/shared/utils/analyzer");
describe('AI Guard: Análise de falhas de segurança', () => {
    it('Deve analisar se a mensagem de erro de token expirado é segura', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .get('/balance')
            .set('Authorization', 'Bearer token_invalido_ou_malformado');
        expect(response.status).toBe(401);
        // Chamamos a IA para analisar o que o servidor respondeu
        const analysis = await (0, analyzer_1.analyzeTestFailure)('/balance', 'Bearer malformed_token', response.body);
        console.log("=== AI SECURITY REPORT ===");
        console.log(`Vulnerability Score: ${analysis.vulnerability_score}/10`);
        console.log(`Analysis: ${analysis.analysis}`);
        console.log(`Suggestion: ${analysis.fix_suggestion}`);
        expect(analysis.vulnerability_score).toBeLessThan(5);
    }, 30000);
});
