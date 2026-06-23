"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.client = exports.pixTransactionCounter = exports.notificationCounter = void 0;
const prom_client_1 = __importDefault(require("prom-client"));
exports.client = prom_client_1.default;
// Coletor padrão (CPU, Memória, etc.) - desabilita em testes para evitar timers abertos
const collectDefaultMetrics = prom_client_1.default.collectDefaultMetrics;
if (process.env.NODE_ENV !== 'test' && !process.env.DISABLE_PROM_COLLECTION) {
    collectDefaultMetrics();
}
// Métrica customizada para Notificações
exports.notificationCounter = new prom_client_1.default.Counter({
    name: 'fintech_notifications_total',
    help: 'Total de notificações enviadas por tipo',
    labelNames: ['type']
});
// Métrica para transações PIX
exports.pixTransactionCounter = new prom_client_1.default.Counter({
    name: 'fintech_pix_transactions_total',
    help: 'Total de transações PIX',
    labelNames: ['status'] // success | failure
});
