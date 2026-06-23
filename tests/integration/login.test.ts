import request from 'supertest';
import { app } from '../../src/server';
import connection from '../../src/shared/infra/database/connection';
import bcrypt from 'bcrypt';

describe('Teste de integração de autenticação', () => {
  beforeAll(async () => {
    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();
    
    const hashedPassword = await bcrypt.hash('123456', 10);
    await connection('users').insert({
      name: 'Login Tester',
      email: 'login@test.com',
      password: hashedPassword,
      cpf: '00011122233',
      balance: 100.00
    });
  });

  afterAll(async () => {
    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();
  });

  it('Deve retornar um token para credenciais válidas', async () => {
    const response = await request(app)
      .post('/login')
      .send({ email: 'login@test.com', password: '123456' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });

  it('Deve rejeitar senha errada', async () => {
    const response = await request(app)
      .post('/login')
      .send({ email: 'login@test.com', password: 'wrong_password' });

    expect(response.status).toBe(401);
  });
});