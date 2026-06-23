"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = globalSetup;
async function globalSetup() {
    // Força o NODE_ENV para test
    process.env.NODE_ENV = 'test';
    // Desabilita coleta de métricas padrão do Prometheus em testes
    process.env.DISABLE_PROM_COLLECTION = 'true';
}
