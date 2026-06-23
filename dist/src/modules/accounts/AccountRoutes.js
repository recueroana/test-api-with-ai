"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountRoutes = void 0;
const express_1 = require("express");
const connection_1 = __importDefault(require("../../shared/infra/database/connection"));
const auth_1 = require("../../shared/middlewares/auth");
const accountRoutes = (0, express_1.Router)();
exports.accountRoutes = accountRoutes;
/**
 * ROTA: GET /me
 * DESC: Retorna o perfil completo do usuário logado + dados da conta.
 */
accountRoutes.get('/me', auth_1.authMiddleware, async (req, res) => {
    const userId = req.user.id;
    try {
        const data = await (0, connection_1.default)('users')
            .join('accounts', 'users.id', '=', 'accounts.user_id')
            .where('users.id', userId)
            .select('users.name', 'users.email', 'users.cpf', 'users.balance', 'accounts.branch', 'accounts.account_number')
            .first();
        if (!data) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        return res.json(data);
    }
    catch (error) {
        return res.status(500).json({ error: 'Erro ao buscar dados do perfil' });
    }
});
/**
 * ROTA: GET /balance
 * DESC: Retorna apenas o saldo atual para testes rápidos.
 */
accountRoutes.get('/balance', auth_1.authMiddleware, async (req, res) => {
    const userId = req.user.id;
    try {
        const user = await (0, connection_1.default)('users')
            .where({ id: userId })
            .select('balance')
            .first();
        return res.json({ balance: user.balance });
    }
    catch (error) {
        return res.status(500).json({ error: 'Erro ao consultar saldo' });
    }
});
