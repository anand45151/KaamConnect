import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createNotification } from '../utils/notify';

const router = Router();

const createReviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000),
  imageUrls: z.array(z.string()).max(4).optional().default([]),
});

// CUSTOMER: Leave a rating & review ONLY for a completed booking
router.post(
  '/',
  authenticate,
  requireRole('CUSTOMER'),
  validateBody(createReviewSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { bookingId, rating, comment, imageUrls } = req.body as z.infer<
      typeof createReviewSchema
    >;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { worker: true, review: true, job: true },
    });

    if (!booking || booking.customerId !== req.user!.customerProfileId) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (booking.status !== 'COMPLETED') {
      res.status(400).json({ error: 'You can only review a worker after the job is completed.' });
      return;
    }

    if (booking.review) {
      res.status(409).json({ error: 'You have already reviewed this booking.' });
      return;
    }

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          bookingId,
          customerId: booking.customerId,
          workerId: booking.workerId,
          rating,
          comment,
          imageUrls,
        },
      });

      const stats = await tx.review.aggregate({
        where: { workerId: booking.workerId, isHidden: false },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await tx.workerProfile.update({
        where: { id: booking.workerId },
        data: {
          averageRating: Number((stats._avg.rating ?? rating).toFixed(2)),
          totalReviews: stats._count.rating,
        },
      });

      return created;
    });

    await createNotification({
      userId: booking.worker.userId,
      type: 'NEW_REVIEW',
      title: `New ${rating}★ Review Received`,
      message: `${req.user!.name} reviewed your work on "${booking.job.title}".`,
      link: '/worker/profile',
    });

    res.status(201).json({ review });
  }
);

// Public/Authenticated: Get reviews for a worker
router.get('/worker/:workerId', async (req, res: Response): Promise<void> => {
  const reviews = await prisma.review.findMany({
    where: { workerId: String(req.params.workerId), isHidden: false },
    include: {
      customer: { include: { user: { select: { name: true, profilePicture: true } } } },
      booking: { include: { job: { select: { title: true, category: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

export default router;
