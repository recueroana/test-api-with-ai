"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardService = void 0;
const connection_1 = __importDefault(require("../../shared/infra/database/connection"));
class CardService {
    static generatePAN() {
        // Simula a geração de um número de cartão de 16 dígitos (começando com 4 para Visa)
        return "4" + Math.random().toString().slice(2, 17);
    }
    static generateCVV() {
        // Gera 3 dígitos aleatórios
        return Math.floor(100 + Math.random() * 900).toString();
    }
    static async create(userId, holderName) {
        const cardNumber = this.generatePAN();
        const cvv = this.generateCVV();
        // Data de expiração: 5 anos a partir de hoje
        const expDate = new Date();
        expDate.setFullYear(expDate.getFullYear() + 5);
        const expirationDate = `${String(expDate.getMonth() + 1).padStart(2, '0')}/${String(expDate.getFullYear()).slice(-2)}`;
        const [card] = await (0, connection_1.default)('virtual_cards').insert({
            user_id: userId,
            card_number: cardNumber,
            card_holder: holderName.toUpperCase(),
            expiration_date: expirationDate,
        }).returning('*');
        // Retornamos o CVV apenas aqui (ele não existe no banco)
        return { ...card, cvv };
    }
}
exports.CardService = CardService;
