"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const server_1 = require("../../src/server");
const connection_1 = __importDefault(require("../../src/shared/infra/database/connection"));
const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';
describe('Módulo Antifraude com IA', () => {
    let token;
    let senderId;
    let receiverId;
    const receiverCpf = '99977766655';
    const originalForceAntifraud = process.env.FORCE_ANTIFRAUD;
    const originalLocalFallback = process.env.ANTIFRAUD_LOCAL_FALLBACK;
    beforeAll(async () => {
        process.env.FORCE_ANTIFRAUD = 'true';
        process.env.ANTIFRAUD_LOCAL_FALLBACK = 'true';
        delete process.env.SKIP_ANTIFRAUD;
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
        const hashedPassword = await bcrypt_1.default.hash('test1234', 10);
        const [sender] = await (0, connection_1.default)('users').insert({
            name: 'Antifraud Sender',
            email: 'antifraud-sender@test.com',
            password: hashedPassword,
            cpf: '11122233399',
            balance: 1000.00
        }).returning('*');
        const [receiver] = await (0, connection_1.default)('users').insert({
            name: 'Antifraud Receiver',
            email: 'antifraud-receiver@test.com',
            password: hashedPassword,
            cpf: receiverCpf,
            balance: 0
        }).returning('*');
        senderId = sender.id;
        receiverId = receiver.id;
        token = jsonwebtoken_1.default.sign({ id: sender.id, email: sender.email, name: sender.name }, JWT_SECRET, { expiresIn: '1h' });
    });
    afterAll(async () => {
        process.env.FORCE_ANTIFRAUD = originalForceAntifraud;
        process.env.ANTIFRAUD_LOCAL_FALLBACK = originalLocalFallback;
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
    });
    it('Deve BLOQUEAR uma transação suspeita (valor muito alto)', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${token}`)
            .send({
            receiverCpf,
            amount: 99000.00
        });
        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Antifraude');
    });
    it('Deve APROVAR uma transação comum', async () => {
        await (0, connection_1.default)('transactions').insert([
            {
                sender_id: senderId,
                receiver_id: receiverId,
                amount: 10.00,
                type: 'PIX'
            },
            {
                sender_id: senderId,
                receiver_id: receiverId,
                amount: 15.00,
                type: 'PIX'
            }
        ]);
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${token}`)
            .send({
            receiverCpf,
            amount: 25.00
        });
        expect(response.status).toBe(201);
        expect(response.body.message).toBe('PIX realizado com sucesso');
    });
});
