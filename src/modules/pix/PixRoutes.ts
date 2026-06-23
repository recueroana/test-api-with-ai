import { Router } from 'express';
import { authMiddleware } from '../../shared/middlewares/auth';
import { executePixTransfer } from './PixService';

const pixRoutes = Router();

pixRoutes.post('/pix/transfer', authMiddleware, async (req: any, res) => {
  const { receiverCpf, amount } = req.body;
  const senderId = req.user.id;

  try {
    const transaction = await executePixTransfer(senderId, receiverCpf, amount);
    return res.status(201).json({
      message: "PIX realizado com sucesso",
      transaction
    });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
});

export { pixRoutes };