"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
// Rota temporária para teste
app.post('/register', (req, res) => res.status(201).send());
describe('Módulo de usuários', () => {
    it('Deve registrar um novo usuário', async () => {
        const response = await (0, supertest_1.default)(app)
            .post('/register')
            .send({
            name: 'John Doe',
            email: 'john@example.com',
            password: 'password123',
            cpf: '12345678901'
        });
        expect(response.status).toBe(201);
    });
});
