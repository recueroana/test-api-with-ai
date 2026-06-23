"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pixRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../../shared/middlewares/auth");
const PixService_1 = require("./PixService");
const pixRoutes = (0, express_1.Router)();
exports.pixRoutes = pixRoutes;
pixRoutes.post('/pix/transfer', auth_1.authMiddleware, async (req, res) => {
    const { receiverCpf, amount } = req.body;
    const senderId = req.user.id;
    try {
        const transaction = await (0, PixService_1.executePixTransfer)(senderId, receiverCpf, amount);
        return res.status(201).json({
            message: "PIX realizado com sucesso",
            transaction
        });
    }
    catch (error) {
        return res.status(400).json({ error: error.message });
    }
});
