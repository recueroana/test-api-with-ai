"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const connection_1 = __importDefault(require("../../src/shared/infra/database/connection"));
const bcrypt_1 = __importDefault(require("bcrypt"));
describe('Teste de integração de autenticação', () => {
    beforeAll(async () => {
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
        const hashedPassword = await bcrypt_1.default.hash('123456', 10);
        await (0, connection_1.default)('users').insert({
            name: 'Login Tester',
            email: 'login@test.com',
            password: hashedPassword,
            cpf: '00011122233',
            balance: 100.00
        });
    });
    afterAll(async () => {
        await (0, connection_1.default)('notifications').del();
        await (0, connection_1.default)('transactions').del();
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
    });
    it('Deve retornar um token para credenciais válidas', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/login')
            .send({ email: 'login@test.com', password: '123456' });
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('token');
    });
    it('Deve rejeitar senha errada', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/login')
            .send({ email: 'login@test.com', password: 'wrong_password' });
        expect(response.status).toBe(401);
    });
});
