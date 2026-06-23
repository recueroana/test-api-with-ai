"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAccountForUser = void 0;
const connection_1 = __importDefault(require("../../shared/infra/database/connection"));
const createAccountForUser = async (userId, trx) => {
    const branch = "0001"; // Agência padrão
    const accountNumber = Math.floor(100000 + Math.random() * 900000).toString(); // 6 dígitos aleatórios
    const db = trx ?? connection_1.default;
    const [account] = await db('accounts').insert({
        branch,
        account_number: accountNumber,
        user_id: userId
    }).returning('*');
    return account;
};
exports.createAccountForUser = createAccountForUser;
