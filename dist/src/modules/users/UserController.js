"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const secret = process.env.JWT_SECRET || 'fintech-secret-key';
class UserController {
    async register(req, res) {
        const { name, email, password, cpf } = req.body;
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        // Aqui inserimos no banco    
        return res.status(201).json({ message: "Usuário criado com sucesso!" });
    }
    async login(req, res) {
        const { email, password } = req.body;
        // Buscar usuário no banco
        const token = jsonwebtoken_1.default.sign({ id: 'user-id-do-banco' }, secret, { expiresIn: '1d' });
        return res.json({ token });
    }
}
exports.UserController = UserController;
