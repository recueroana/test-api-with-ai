import connection from '../../shared/infra/database/connection';
import { notificationCounter } from '../../shared/infra/metrics/Monitor';

export class NotificationService {
  static async send(userId: string, type: string, message: string) {
    // Persiste no banco de dados para o extrato de notificações
    await connection('notifications').insert({
      user_id: userId,
      type,
      message
    });

    // Incrementar métrica para o Grafana
    notificationCounter.inc({ type });
    
    console.log(`[METRIC] Incrementada notificação do tipo: ${type}`);

    // 2. Simulação de envio (Console log que o Playwright/Jest pode interceptar)
    console.log(`[NOTIFICATION][${type}] for User ${userId}: ${message}`);
  }
}