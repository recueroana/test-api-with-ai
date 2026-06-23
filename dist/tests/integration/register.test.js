"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const connection_1 = __importDefault(require("../../src/shared/infra/database/connection"));
describe('Teste de integração de registro de usuário', () => {
    // Limpa a tabela antes de cada teste para evitar erro de duplicidade
    beforeEach(async () => {
        await (0, connection_1.default)('accounts').del();
        await (0, connection_1.default)('users').del();
    });
    it('Deve criar um novo usuário com sucesso', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .post('/register')
            .send({
            name: 'Test User',
            email: 'test@fintech.com',
            password: 'Password123!',
            cpf: '12345678901'
        });
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body.name).toBe('Test User');
    });
});
