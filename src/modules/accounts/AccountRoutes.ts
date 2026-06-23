import { Router, Request, Response } from 'express';
import connection from '../../shared/infra/database/connection';
import { authMiddleware } from '../../shared/middlewares/auth';

const accountRoutes = Router();

/**
 * ROTA: GET /me
 * DESC: Retorna o perfil completo do usuário logado + dados da conta.
 */
accountRoutes.get('/me', authMiddleware, async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    const data = await connection('users')
      .join('accounts', 'users.id', '=', 'accounts.user_id')
      .where('users.id', userId)
      .select(
        'users.name', 
        'users.email', 
        'users.cpf', 
        'users.balance',
        'accounts.branch',
        'accounts.account_number'
      )
      .first();

    if (!data) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar dados do perfil' });
  }
});

/**
 * ROTA: GET /balance
 * DESC: Retorna apenas o saldo atual para testes rápidos.
 */
accountRoutes.get('/balance', authMiddleware, async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    const user = await connection('users')
      .where({ id: userId })
      .select('balance')
      .first();

    return res.json({ balance: user.balance });
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao consultar saldo' });
  }
});

export { accountRoutes };