import client from 'prom-client';

// Coletor padrão (CPU, Memória, etc.) - desabilita em testes para evitar timers abertos
const collectDefaultMetrics = client.collectDefaultMetrics;
if (process.env.NODE_ENV !== 'test' && !process.env.DISABLE_PROM_COLLECTION) {
  collectDefaultMetrics();
}

// Métrica customizada para Notificações
export const notificationCounter = new client.Counter({
  name: 'fintech_notifications_total',
  help: 'Total de notificações enviadas por tipo',
  labelNames: ['type']
});

// Métrica para transações PIX
export const pixTransactionCounter = new client.Counter({
  name: 'fintech_pix_transactions_total',
  help: 'Total de transações PIX',
  labelNames: ['status'] // success | failure
});

export { client };