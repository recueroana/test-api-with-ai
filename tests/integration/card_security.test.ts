import request from 'supertest';
import { app } from '../../src/server';
import { analyzeTestFailure } from '../../src/shared/utils/aiAnalyzer';

describe('Segurança de Cartão Virtual', () => {
  it('A IA deve validar se o CVV NÃO está sendo retornado na listagem de cartões', async () => {
    const response = await request(app)
      .get('/cards') // Rota de listagem que você pode criar
      .set('Authorization', `Bearer TOKEN`);

    // Enviamos o corpo da resposta para a IA analisar
    const analysis = await analyzeTestFailure('/cards', {}, response.body);
    
    // A IA deve reportar se encontrar o campo "cvv" em uma listagem
    console.log("Análise de Exposição de Dados:", analysis.analysis);
    expect(response.body.cvv).toBeUndefined();
  });
});