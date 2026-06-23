"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = globalTeardown;
const connection_1 = __importDefault(require("../src/shared/infra/database/connection"));
const Monitor_1 = require("../src/shared/infra/metrics/Monitor");
async function globalTeardown() {
    try {
        // Fecha todas as conexões e intervalos do Prometheus
        if (Monitor_1.client.register && typeof Monitor_1.client.register.clear === 'function') {
            Monitor_1.client.register.clear();
        }
        // Fecha a conexão do banco de dados
        await connection_1.default.destroy();
        console.log('Database connection closed');
        // Força saída limpa
        process.exit(0);
    }
    catch (error) {
        console.error('Error closing database connection:', error);
        process.exit(1);
    }
}
