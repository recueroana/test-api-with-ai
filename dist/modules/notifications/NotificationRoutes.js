"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../../shared/middlewares/auth");
const connection_1 = __importDefault(require("../../shared/infra/database/connection"));
const notificationRoutes = (0, express_1.Router)();
exports.notificationRoutes = notificationRoutes;
notificationRoutes.get('/notifications', auth_1.authMiddleware, async (req, res) => {
    const notifications = await (0, connection_1.default)('notifications')
        .where({ user_id: req.user.id })
        .orderBy('created_at', 'desc');
    return res.json(notifications);
});
