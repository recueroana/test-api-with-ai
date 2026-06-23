import { Router } from 'express';
import { authMiddleware } from '../../shared/middlewares/auth';
import { CardService } from './CardService';
import { NotificationService } from '../notifications/NotificationService';

const cardRoutes = Router();

cardRoutes.post('/cards/virtual', authMiddleware, async (req: any, res) => {
  try {
    const card = await CardService.create(req.user.id, req.user.name);
    
    await NotificationService.send(
      req.user.id,
      'CARD_CREATED',
      `Seu novo cartão virtual final ${card.card_number.slice(-4)} foi gerado com sucesso.`
    );

    return res.status(201).json(card);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao gerar cartão virtual" });
  }
});

export { cardRoutes };