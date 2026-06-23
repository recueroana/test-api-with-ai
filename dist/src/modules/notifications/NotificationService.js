"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const connection_1 = __importDefault(require("../../shared/infra/database/connection"));
const Monitor_1 = require("../../shared/infra/metrics/Monitor");
class NotificationService {
    static async send(userId, type, message) {
        // Persiste no banco de dados para o extrato de notificações
        await (0, connection_1.default)('notifications').insert({
            user_id: userId,
            type,
            message
        });
        // Incrementar métrica para o Grafana
        Monitor_1.notificationCounter.inc({ type });
        console.log(`[METRIC] Incrementada notificação do tipo: ${type}`);
        // 2. Simulação de envio (Console log que o Playwright/Jest pode interceptar)
        console.log(`[NOTIFICATION][${type}] for User ${userId}: ${message}`);
    }
}
exports.NotificationService = NotificationService;
