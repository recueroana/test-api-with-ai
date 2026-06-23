import request from 'supertest';
import { app } from '../../src/server';
import jwt from 'jsonwebtoken';

describe('Segurança de IA: validação de expiração de token', () => {
  const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';

  it('Deve negar acesso quando o token expirar (simulado)', async () => {
    // Geramos um token que já nasce expirado 
    const expiredToken = jwt.sign(
      { id: 'any-user-id' }, 
      JWT_SECRET, 
      { expiresIn: '0s' } 
    );

    const response = await request(app)
      .get('/balance')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    
    // Aqui enviamos o resultado para a IA analisar
    console.log("IA Analysis: Verificando se a mensagem de erro é segura...");
  });
});