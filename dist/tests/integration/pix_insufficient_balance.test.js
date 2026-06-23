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
describe('Transferencia de PIX  - Saldo Insuficiente', () => {
    let userToken;
    let receiverCpf = '99988877766';
    const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';
    const seedUsers = async () => {
        // Limpar dados de teste na ordem correta (dependências primeiro)
        process.env.SKIP_ANTIFRAUD = 'true';
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
        const hashedPassword = await bcrypt_1.default.hash('123456', 10);
        const [user] = await (0, connection_1.default)('users').insert({
            name: 'User Low Balance',
            email: 'lowbalance@test.com',
            password: hashedPassword,
            cpf: '11122233344',
            balance: 50.00
        }).returning('*');
        await (0, connection_1.default)('users').insert({
            name: 'Receiver Test',
            email: 'receiver@test.com',
            password: hashedPassword,
            cpf: receiverCpf,
            balance: 0
        });
        userToken = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '1h' });
    };
    beforeEach(async () => {
        await seedUsers();
    });
    afterAll(async () => {
        delete process.env.SKIP_ANTIFRAUD;
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
    });
    it('Deve REJEITAR PIX quando o saldo é insuficiente', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            receiverCpf,
            amount: 100.00 // Tentando transferir R$ 100,00 com saldo de R$ 50,00
        });
        // Deve retornar erro 400
        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Saldo insuficiente');
        // Verificar que o saldo não foi alterado
        const user = await (0, connection_1.default)('users').where({ cpf: '11122233344' }).first();
        expect(Number(user.balance)).toBe(50.00);
        // Verificar que nenhuma transação foi criada
        const transactions = await (0, connection_1.default)('transactions').where({ sender_id: user.id });
        expect(transactions.length).toBe(0);
    });
    it('Deve PERMITIR PIX quando o saldo é suficiente', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            receiverCpf,
            amount: 25.00 // Transferindo R$ 25,00 com saldo de R$ 50,00
        });
        // Deve retornar sucesso 201
        expect(response.status).toBe(201);
        expect(response.body.message).toBe('PIX realizado com sucesso');
        // Verificar que o saldo foi debitado corretamente
        const user = await (0, connection_1.default)('users').where({ cpf: '11122233344' }).first();
        expect(Number(user.balance)).toBe(25.00); // 50.00 - 25.00
        // Verificar que o destinatário recebeu o valor
        const receiver = await (0, connection_1.default)('users').where({ cpf: receiverCpf }).first();
        expect(Number(receiver.balance)).toBe(25.00);
        // Verificar que a transação foi registrada
        const transactions = await (0, connection_1.default)('transactions').where({ sender_id: user.id });
        expect(transactions.length).toBe(1);
        expect(Number(transactions[0].amount)).toBe(25.00);
    });
    it('Deve REJEITAR PIX de valor exato igual ao saldo (deixaria zero)', async () => {
        // Primeiro, vamos ajustar o saldo para exatamente R$ 30,00
        await (0, connection_1.default)('users').where({ cpf: '11122233344' }).update({ balance: 30.00 });
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            receiverCpf,
            amount: 30.00 // Tentando transferir exatamente o saldo disponível
        });
        // Deve retornar erro 400 (saldo insuficiente para deixar zero)
        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Saldo insuficiente');
        // Verificar que o saldo não foi alterado
        const user = await (0, connection_1.default)('users').where({ cpf: '11122233344' }).first();
        expect(Number(user.balance)).toBe(30.00);
    });
    it('Deve REJEITAR PIX quando a chave PIX informada não existir', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/pix/transfer')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            receiverCpf: '00000000000',
            amount: 10.00
        });
        expect(response.status).toBe(400);
        expect(response.body.error).toContain('Destinatário não encontrado');
        // Verificar que o saldo não foi alterado
        const user = await (0, connection_1.default)('users').where({ cpf: '11122233344' }).first();
        expect(Number(user.balance)).toBe(50.00);
    });
});
