"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cardRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../../shared/middlewares/auth");
const CardService_1 = require("./CardService");
const NotificationService_1 = require("../notifications/NotificationService");
const cardRoutes = (0, express_1.Router)();
exports.cardRoutes = cardRoutes;
cardRoutes.post('/cards/virtual', auth_1.authMiddleware, async (req, res) => {
    try {
        const card = await CardService_1.CardService.create(req.user.id, req.user.name);
        await NotificationService_1.NotificationService.send(req.user.id, 'CARD_CREATED', `Seu novo cartão virtual final ${card.card_number.slice(-4)} foi gerado com sucesso.`);
        return res.status(201).json(card);
    }
    catch (error) {
        return res.status(500).json({ error: "Erro ao gerar cartão virtual" });
    }
});
