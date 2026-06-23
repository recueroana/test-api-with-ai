import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import knex from 'knex'; // Importe sua config de conexão

const secret = process.env.JWT_SECRET || 'fintech-secret-key';

export class UserController {
  async register(req: Request, res: Response) {
    const { name, email, password, cpf } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Aqui inserimos no banco    
    return res.status(201).json({ message: "Usuário criado com sucesso!" });
  }

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    // Buscar usuário no banco
   
    const token = jwt.sign({ id: 'user-id-do-banco' }, secret, { expiresIn: '1d' });
    return res.json({ token });
  }
}