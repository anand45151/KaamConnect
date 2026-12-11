import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(authenticate);

const complaintSchema = z.object({
  bookingId: z.string().optional().nullable(),
  reportedUserId: z.string().optional().nullable(),
  subject: z.string().min(4).max(150),
  description: z.string().min(10).max(2000),
  category: z.string().default('SERVICE_ISSUE'),
});

router.post(
  '/',
  validateBody(complaintSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const data = req.body as z.infer<typeof complaintSchema>;
    const complaint = await prisma.complaint.create({
      data: {
        reporterId: req.user!.id,
        bookingId: data.bookingId || null,
        reportedUserId: data.reportedUserId || null,
        subject: data.subject,
        description: data.description,
        category: data.category,
      },
    });
    res.status(201).json({ complaint });
  }
);

router.get('/my', async (req: AuthRequest, res: Response): Promise<void> => {
  const complaints = await prisma.complaint.findMany({
    where: { reporterId: req.user!.id },
    include: {
      booking: { include: { job: { select: { title: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ complaints });
});

export default router;
