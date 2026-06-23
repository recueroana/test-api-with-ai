"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const connection_1 = __importDefault(require("../../src/shared/infra/database/connection"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
describe('PIX Stress Test: Race Condition & Payload Integrity', () => {
    let senderToken;
    let senderId;
    let receiverCpf = '99988877766';
    const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';
    const originalSkipAntifraud = process.env.SKIP_ANTIFRAUD;
    beforeAll(async () => {
        process.env.SKIP_ANTIFRAUD = 'true';
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
        // Criar Remetente com exatamente R$ 150,00
        const hashedPassword = await bcrypt_1.default.hash('123456', 10);
        const [sender] = await (0, connection_1.default)('users').insert({
            name: 'Sender Stress',
            email: 'sender@stress.com',
            password: hashedPassword,
            cpf: '11122233344',
            balance: 150.00
        }).returning('*');
        // Criar Destinatário
        await (0, connection_1.default)('users').insert({
            name: 'Receiver Stress',
            email: 'receiver@stress.com',
            password: hashedPassword,
            cpf: receiverCpf,
            balance: 0
        });
        senderId = sender.id;
        senderToken = jsonwebtoken_1.default.sign({ id: sender.id, email: sender.email, name: sender.name }, JWT_SECRET, { expiresIn: '1h' });
    });
    afterAll(async () => {
        process.env.SKIP_ANTIFRAUD = originalSkipAntifraud;
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
    });
    it('RACE CONDITION: Não deve permitir 2 PIXs de R$ 100 com saldo de R$ 150', async () => {
        // Disparamos 10 requisições ao mesmo tempo
        const requests = Array(10).fill(null).map(() => (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${senderToken}`)
            .send({ receiverCpf, amount: 100.00 }));
        const results = await Promise.all(requests);
        const successes = results.filter(r => r.status === 201);
        const failures = results.filter(r => r.status === 400);
        console.log(`Sucessos: ${successes.length} | Falhas: ${failures.length}`);
        // Validação de Negócio: Apenas 1 transação deve ter passado
        expect(successes.length).toBe(1);
        // Validar saldo final no banco para garantir que não está negativo
        const user = await (0, connection_1.default)('users').where({ cpf: '11122233344' }).first();
        expect(Number(user.balance)).toBe(50.00);
    });
});
