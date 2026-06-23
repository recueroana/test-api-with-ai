"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
describe('Módulo Antifraude com IA', () => {
    it('Deve BLOQUEAR uma transação suspeita (Valor muito alto)', async () => {
        // Simulando login e obtendo token (assumindo que você já tem o token do usuário)
        const token = "SEU_TOKEN_DE_TESTE";
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${token}`)
            .send({
            receiverCpf: '12345678901',
            amount: 99000.00 // Valor atípico para forçar o bloqueio da IA
        });
        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Antifraude');
        console.log("IA bloqueou corretamente:", response.body.error);
    });
    it('Deve APROVAR uma transação comum', async () => {
        const token = "SEU_TOKEN_DE_TESTE";
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${token}`)
            .send({
            receiverCpf: '12345678901',
            amount: 25.00
        });
        expect(response.status).toBe(201);
    });
});
