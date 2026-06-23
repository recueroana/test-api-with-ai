import request from 'supertest';
import { app } from '../../src/server';
import connection from '../../src/shared/infra/database/connection';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';

describe('Fluxo de Notificações', () => {
  let senderToken: string;
  let senderId: string;
  let receiverCpf = '99988877799';
  const originalForceAntifraud = process.env.FORCE_ANTIFRAUD;
  const originalLocalFallback = process.env.ANTIFRAUD_LOCAL_FALLBACK;

  const seedNotificationUsers = async () => {
    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();

    const hashedPassword = await bcrypt.hash('test1234', 10);

    const [sender] = await connection('users').insert({
      name: 'Notification Sender',
      email: 'notification-sender@test.com',
      password: hashedPassword,
      cpf: '11122233388',
      balance: 1000.00
    }).returning('*');

    await connection('users').insert({
      name: 'Notification Receiver',
      email: 'notification-receiver@test.com',
      password: hashedPassword,
      cpf: receiverCpf,
      balance: 0
    });

    senderId = sender.id;
    senderToken = jwt.sign({ id: sender.id, email: sender.email, name: sender.name }, JWT_SECRET, { expiresIn: '1h' });
  };

  beforeEach(async () => {
    await seedNotificationUsers();
  });

  afterAll(async () => {
    process.env.FORCE_ANTIFRAUD = originalForceAntifraud;
    process.env.ANTIFRAUD_LOCAL_FALLBACK = originalLocalFallback;
    delete process.env.SKIP_ANTIFRAUD;

    await connection('notifications').del();
    await connection('transactions').del();
    await connection('accounts').del();
    await connection('users').del();
  });

  afterEach(async () => {
    delete process.env.FORCE_ANTIFRAUD;
    delete process.env.ANTIFRAUD_LOCAL_FALLBACK;
  });

  it('Deve registrar notificação de bloqueio quando o Antifraude agir', async () => {
    // Temporariamente ativa antifraude com fallback local
    process.env.FORCE_ANTIFRAUD = 'true';
    process.env.ANTIFRAUD_LOCAL_FALLBACK = 'true';

    const response = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${senderToken}`)
      .send({ 
        receiverCpf,
        amount: 99000.00  // Valor alto para ativar o antifraude local
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Antifraude');

    // Verifica se existe uma notificação de alerta no banco para esse usuário
    const notification = await connection('notifications')
      .where({ user_id: senderId, type: 'SECURITY_ALERT' })
      .first();

    expect(notification).toBeDefined();
    expect(notification.message).toContain('comportamento atípico');

    // Limpar para próximo teste
    delete process.env.FORCE_ANTIFRAUD;
    delete process.env.ANTIFRAUD_LOCAL_FALLBACK;
  });

  it('Deve registrar notificações de PIX_SENT e PIX_RECEIVED em transação bem-sucedida', async () => {
    const response = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${senderToken}`)
      .send({ 
        receiverCpf,
        amount: 50.00
      });

    expect(response.status).toBe(201);

    // Verifica se foi criada notificação PIX_SENT para o remetente
    const sentNotification = await connection('notifications')
      .where({ user_id: senderId, type: 'PIX_SENT' })
      .orderBy('created_at', 'desc')
      .first();

    expect(sentNotification).toBeDefined();
    expect(sentNotification.message).toContain('R$ 50');
    expect(sentNotification.message).toContain(receiverCpf);

    // Verifica se foi criada notificação PIX_RECEIVED para o destinatário
    const receiver = await connection('users').where({ cpf: receiverCpf }).first();
    const receivedNotification = await connection('notifications')
      .where({ user_id: receiver.id, type: 'PIX_RECEIVED' })
      .orderBy('created_at', 'desc')
      .first();

    expect(receivedNotification).toBeDefined();
    expect(receivedNotification.message).toContain('R$ 50');
  });

  it('Deve retornar todas as notificações do usuário autenticado via GET /notifications', async () => {
    // Primeiro, criar uma notificação realizando uma transferência
    const response1 = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${senderToken}`)
      .send({ 
        receiverCpf,
        amount: 25.00
      });

    expect(response1.status).toBe(201);

    // Agora verificar as notificações do usuário
    const response = await request(app)
      .get('/notifications')
      .set('Authorization', `Bearer ${senderToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    
    // Verificar que há notificações de PIX_SENT
    const pixSentNotifications = response.body.filter((n: any) => n.type === 'PIX_SENT');
    expect(pixSentNotifications.length).toBeGreaterThan(0);
  });
});