"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const connection_1 = __importDefault(require("../../src/shared/infra/database/connection"));
describe('Fluxo de Notificações', () => {
    it('Deve registrar notificação de bloqueio quando o Antifraude agir', async () => {
        // Simula tentativa de fraude (valor alto)
        const res = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer TOKEN_VALIDO`)
            .send({ receiverCpf: '123...', amount: 999999 });
        // Verifica se existe uma notificação de alerta no banco para esse usuário
        const notification = await (0, connection_1.default)('notifications')
            .where({ type: 'SECURITY_ALERT' })
            .first();
        expect(notification).toBeDefined();
        expect(notification.message).toContain('atípica');
    });
});
