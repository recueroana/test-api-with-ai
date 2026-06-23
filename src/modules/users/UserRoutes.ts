import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import connection from '../../shared/infra/database/connection';
import { createAccountForUser } from '../accounts/AccountService';

const userRoutes = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fintech-super-secret';

/**
 * ROTA: POST /register
 * DESC: Cria um usuário e gera automaticamente sua conta bancária.
 */
userRoutes.post('/register', async (req: Request, res: Response) => {
  const { name, email, password, cpf } = req.body;

  if (!name || !email || !password || !cpf) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      details: 'name, email, password and cpf are mandatory' 
    });
  }

  try {
    // 1. Verificar se o utilizador ou CPF já existem
    const userExists = await connection('users')
      .where({ email })
      .orWhere({ cpf })
      .first();

    if (userExists) {
      return res.status(400).json({ error: 'User with this email or CPF already exists' });
    }

    // 2. Encriptar a password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Inserir o utilizador e criar a conta em uma transação para garantir consistência
    const result = await connection.transaction(async (trx) => {
      const [newUser] = await trx('users').insert({
        name,
        email,
        password: hashedPassword,
        cpf,
        balance: 0
      }).returning(['id', 'name', 'email', 'cpf', 'balance', 'created_at']);

      const account = await createAccountForUser(newUser.id, trx);
      
      return { newUser, account };
    });

    return res.status(201).json({
      ...result.newUser,
      account: {
        branch: result.account.branch,
        number: result.account.account_number
      }
    });

  } catch (error) {
    console.error('Register Error:', error);
    return res.status(500).json({ error: 'Internal server error during registration' });
  }
});

/**
 * ROTA: POST /login
 * DESC: Autentica o utilizador e devolve um token JWT.
 */
userRoutes.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await connection('users').where({ email }).first();

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
});

export { userRoutes };