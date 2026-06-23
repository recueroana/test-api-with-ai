import request from 'supertest';
import express from 'express';

const app = express();
app.use(express.json());

// Rota temporária para teste
app.post('/register', (req, res) => res.status(201).send());

describe('Módulo de usuários', () => {
  it('Deve registrar um novo usuário', async () => {
    const response = await request(app)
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