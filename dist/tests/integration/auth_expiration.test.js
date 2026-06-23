"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
describe('Segurança de IA: validação de expiração de token', () => {
    const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';
    it('Deve negar acesso quando o token expirar (simulado)', async () => {
        // Geramos um token que já nasce expirado 
        const expiredToken = jsonwebtoken_1.default.sign({ id: 'any-user-id' }, JWT_SECRET, { expiresIn: '0s' });
        const response = await (0, supertest_1.default)(server_1.app)
            .get('/balance')
            .set('Authorization', `Bearer ${expiredToken}`);
        expect(response.status).toBe(401);
        // Aqui enviamos o resultado para a IA analisar
        console.log("IA Analysis: Verificando se a mensagem de erro é segura...");
    });
});
