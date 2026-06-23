"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = require("../../src/server");
const aiAnalyzer_1 = require("../../src/shared/utils/aiAnalyzer");
describe('Segurança de Cartão Virtual', () => {
    it('A IA deve validar se o CVV NÃO está sendo retornado na listagem de cartões', async () => {
        const response = await (0, supertest_1.default)(server_1.app)
            .get('/cards') // Rota de listagem que você pode criar
            .set('Authorization', `Bearer TOKEN`);
        // Enviamos o corpo da resposta para a IA analisar
        const analysis = await (0, aiAnalyzer_1.analyzeTestFailure)('/cards', {}, response.body);
        // A IA deve reportar se encontrar o campo "cvv" em uma listagem
        console.log("Análise de Exposição de Dados:", analysis.analysis);
        expect(response.body.cvv).toBeUndefined();
    });
});
