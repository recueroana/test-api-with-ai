import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { app } from '../../src/server';
import connection from '../../src/shared/infra/database/connection';

const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';

describe('Módulo Antifraude com IA', () => {
  let token: string;
  let senderId: string;
  let receiverId: string;
  const receiverCpf = '99977766655';
  const originalForceAntifraud = process.env.FORCE_ANTIFRAUD;
  const originalLocalFallback = process.env.ANTIFRAUD_LOCAL_FALLBACK;

  beforeAll(async () => {
    process.env.FORCE_ANTIFRAUD = 'true';
    process.env.ANTIFRAUD_LOCAL_FALLBACK = 'true';
    delete process.env.SKIP_ANTIFRAUD;

    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();

    const hashedPassword = await bcrypt.hash('test1234', 10);

    const [sender] = await connection('users').insert({
      name: 'Antifraud Sender',
      email: 'antifraud-sender@test.com',
      password: hashedPassword,
      cpf: '11122233399',
      balance: 1000.00
    }).returning('*');

    const [receiver] = await connection('users').insert({
      name: 'Antifraud Receiver',
      email: 'antifraud-receiver@test.com',
      password: hashedPassword,
      cpf: receiverCpf,
      balance: 0
    }).returning('*');

    senderId = sender.id;
    receiverId = receiver.id;
    token = jwt.sign({ id: sender.id, email: sender.email, name: sender.name }, JWT_SECRET, { expiresIn: '1h' });
  });

  afterAll(async () => {
    process.env.FORCE_ANTIFRAUD = originalForceAntifraud;
    process.env.ANTIFRAUD_LOCAL_FALLBACK = originalLocalFallback;

    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();
  });

  it('Deve BLOQUEAR uma transação suspeita (valor muito alto)', async () => {
    const response = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send({
        receiverCpf,
        amount: 99000.00
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Antifraude');
  });

  it('Deve APROVAR uma transação comum', async () => {
    await connection('transactions').insert([
      {
        sender_id: senderId,
        receiver_id: receiverId,
        amount: 10.00,
        type: 'PIX'
      },
      {
        sender_id: senderId,
        receiver_id: receiverId,
        amount: 15.00,
        type: 'PIX'
      }
    ]);

    const response = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send({
        receiverCpf,
        amount: 25.00
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('PIX realizado com sucesso');
  });
});