import request from 'supertest';
import { app } from '../../src/server';
import connection from '../../src/shared/infra/database/connection';

describe('Teste de integração de registro de usuário', () => {
  // Limpa a tabela antes de cada teste para evitar erro de duplicidade
  beforeEach(async () => {
    await connection('accounts').del();
    await connection('users').del();
  });

  it('Deve criar um novo usuário com sucesso', async () => {
    const response = await request(app)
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