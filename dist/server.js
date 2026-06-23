"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
// Importação das Rotas
const UserRoutes_1 = require("./modules/users/UserRoutes");
const AccountRoutes_1 = require("./modules/accounts/AccountRoutes");
const PixRoutes_1 = require("./modules/pix/PixRoutes");
const NotificationRoutes_1 = require("./modules/notifications/NotificationRoutes");
const CardRoutes_1 = require("./modules/cards/CardRoutes");
const Monitor_1 = require("./shared/infra/metrics/Monitor");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
// Middlewares Globais
app.use(express_1.default.json());
// 2. Registro das Rotas da Fintech
app.use(UserRoutes_1.userRoutes); // Cadastro e Login
app.use(AccountRoutes_1.accountRoutes); // Perfil e Saldo
app.use(PixRoutes_1.pixRoutes); // Transferências PIX e Antifraude IA
app.use(NotificationRoutes_1.notificationRoutes); // Histórico de Alertas e Mensagens
app.use(CardRoutes_1.cardRoutes); // Cartão virtual
// Rota de Health Check
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'Fintech API with AI',
        timestamp: new Date().toISOString()
    });
});
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', Monitor_1.client.register.contentType);
    res.end(await Monitor_1.client.register.metrics());
});
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`🚀 Servidor Fintech rodando em http://localhost:${PORT}`);
        console.log(`📊 Allure Reports pronto para coletar métricas.`);
    });
}
