import { test, expect } from '@playwright/test';

test('Fluxo PIX: Usuário A para Usuário B', async ({ request }) => {
  // 1. Cadastro e Login do Remetente (Simulado)
  // 2. Cadastro e Login do Destinatário
  
  // 3. Execução do PIX
  const response = await request.post('/pix/transfer', {
    data: { receiverCpf: '99988877766', amount: 50.00 },
    headers: { 'Authorization': `Bearer TOKEN_DO_USER_A` }
  });

  expect(response.status()).toBe(201);
});