import express from 'express';
import dotenv from 'dotenv';

// Importação das Rotas
import { userRoutes } from './modules/users/UserRoutes';
import { accountRoutes } from './modules/accounts/AccountRoutes';
import { pixRoutes } from './modules/pix/PixRoutes';
import { notificationRoutes } from './modules/notifications/NotificationRoutes';
import { cardRoutes } from './modules/cards/CardRoutes';
import { client } from './shared/infra/metrics/Monitor';

dotenv.config();

const app = express();

// Middlewares Globais
app.use(express.json());

// 2. Registro das Rotas da Fintech
app.use(userRoutes);         // Cadastro e Login
app.use(accountRoutes);      // Perfil e Saldo
app.use(pixRoutes);          // Transferências PIX e Antifraude IA
app.use(notificationRoutes); // Histórico de Alertas e Mensagens
app.use(cardRoutes);         // Cartão virtual

// Rota de Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Fintech API with AI',
    timestamp: new Date().toISOString() 
  });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

export { app };

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor Fintech rodando em http://localhost:${PORT}`);
    console.log(`📊 Allure Reports pronto para coletar métricas.`);
  });
}