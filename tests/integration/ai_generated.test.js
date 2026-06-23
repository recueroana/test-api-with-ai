"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const api_1 = require("jest-allure2-reporter/api");
const server_1 = require("../../src/server");
const generate_scenarios_1 = require("../ai-scripts/generate-scenarios");
describe('Cenário Negativo Gerado por IA', () => {
    it('deve falhar no registro de todas as cargas inválidas geradas pela IA', async () => {
        const { scenarios } = await (0, generate_scenarios_1.getNegativeScenarios)();
        for (const item of scenarios) {
            // Adicionando informações ao Allure dinamicamente
            api_1.allure.description(`Cenário gerado por IA: ${item.scenario}`);
            api_1.allure.severity(item.scenario.includes('CPF') ? 'critical' : 'normal');
            const response = await (0, supertest_1.default)(server_1.app)
                .post('/register')
                .send(item.payload);
            expect(response.status).toBe(400);
        }
    }, 20000);
});
