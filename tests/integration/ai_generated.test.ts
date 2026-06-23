import request from 'supertest';
import { allure } from 'jest-allure2-reporter/api';
import { app } from '../../src/server';
import { getNegativeScenarios } from '../ai-scripts/generate-scenarios';

describe('Cenário Negativo Gerado por IA', () => {
  it('deve falhar no registro de todas as cargas inválidas geradas pela IA', async () => {
    const { scenarios } = await getNegativeScenarios();

    for (const item of scenarios) {
      // Adicionando informações ao Allure dinamicamente
      allure.description(`Cenário gerado por IA: ${item.scenario}`);
      allure.severity(item.scenario.includes('CPF') ? 'critical' : 'normal');

      const response = await request(app)
        .post('/register')
        .send(item.payload);

      expect(response.status).toBe(400);
    }
  }, 20000);
});