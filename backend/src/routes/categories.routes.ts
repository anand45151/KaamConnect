import { Router, Response } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

router.get('/', async (_req, res: Response): Promise<void> => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { jobs: true, workerSkills: true },
        },
      },
    });
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ error: 'Database connection error. Check DATABASE_URL credentials.' });
  }
});

export default router;
