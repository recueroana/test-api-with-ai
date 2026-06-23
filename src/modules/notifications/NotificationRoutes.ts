import { Router } from 'express';
import { authMiddleware } from '../../shared/middlewares/auth';
import connection from '../../shared/infra/database/connection';

const notificationRoutes = Router();

notificationRoutes.get('/notifications', authMiddleware, async (req: any, res) => {
  const notifications = await connection('notifications')
    .where({ user_id: req.user.id })
    .orderBy('created_at', 'desc');

  return res.json(notifications);
});

export { notificationRoutes };