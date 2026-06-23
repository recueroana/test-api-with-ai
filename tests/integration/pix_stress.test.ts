import request from 'supertest';
import { app } from '../../src/server';
import connection from '../../src/shared/infra/database/connection';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

describe('Teste Stress: Condição de integridade da carga útil', () => {
  let senderToken: string;
  let senderId: string;
  let receiverCpf = '99988877766';
  const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';
  const originalSkipAntifraud = process.env.SKIP_ANTIFRAUD;

  beforeAll(async () => {
    process.env.SKIP_ANTIFRAUD = 'true';
    
    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();

    // Criar Remetente com exatamente R$ 150,00
    const hashedPassword = await bcrypt.hash('123456', 10);
    const [sender] = await connection('users').insert({
      name: 'Sender Stress',
      email: 'sender@stress.com',
      password: hashedPassword,
      cpf: '11122233344',
      balance: 150.00
    }).returning('*');

    // Criar Destinatário
    await connection('users').insert({
      name: 'Receiver Stress',
      email: 'receiver@stress.com',
      password: hashedPassword,
      cpf: receiverCpf,
      balance: 0
    });

    senderId = sender.id;
    senderToken = jwt.sign({ id: sender.id, email: sender.email, name: sender.name }, JWT_SECRET, { expiresIn: '1h' });
  });

  afterAll(async () => {
    process.env.SKIP_ANTIFRAUD = originalSkipAntifraud;
    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();
  });

  it('RACE CONDITION: Não deve permitir 2 PIXs de R$ 100 com saldo de R$ 150', async () => {
    // Disparamos 10 requisições ao mesmo tempo
    const requests = Array(10).fill(null).map(() => 
      request(app)
        .post('/pix/transfer')
        .set('Authorization', `Bearer ${senderToken}`)
        .send({ receiverCpf, amount: 100.00 })
    );

    const results = await Promise.all(requests);

    const successes = results.filter(r => r.status === 201);
    const failures = results.filter(r => r.status === 400);

    console.log(`Sucessos: ${successes.length} | Falhas: ${failures.length}`);

    // Validação de Negócio: Apenas 1 transação deve ter passado
    expect(successes.length).toBe(1);
    
    // Validar saldo final no banco para garantir que não está negativo
    const user = await connection('users').where({ cpf: '11122233344' }).first();
    expect(Number(user.balance)).toBe(50.00);
  });
});