import { Router, Response } from 'express';
import { z } from 'zod';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createNotification } from '../utils/notify';

const router = Router();

router.use(authenticate);

// List bookings for current customer or worker
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const where =
    req.user!.role === 'CUSTOMER'
      ? { customerId: req.user!.customerProfileId! }
      : req.user!.role === 'WORKER'
        ? { workerId: req.user!.workerProfileId! }
        : {};

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      job: { include: { category: true } },
      customer: {
        include: {
          user: { select: { id: true, name: true, mobile: true, profilePicture: true } },
        },
      },
      worker: {
        include: {
          user: { select: { id: true, name: true, mobile: true, profilePicture: true } },
        },
      },
      payment: true,
      review: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ bookings });
});

// WORKER: Start job -> IN_PROGRESS
router.post(
  '/:id/start',
  requireRole('WORKER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const bookingId = String(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { job: true, customer: true },
    });

    if (!booking || booking.workerId !== req.user!.workerProfileId) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (booking.status !== 'CONFIRMED') {
      res.status(400).json({ error: 'Only confirmed bookings can be started.' });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'IN_PROGRESS', startedAt: new Date() },
      });
      await tx.job.update({
        where: { id: booking.jobId },
        data: { status: 'IN_PROGRESS' },
      });
      return b;
    });

    await createNotification({
      userId: booking.customer.userId,
      type: 'JOB_STARTED',
      title: 'Work Started',
      message: `${req.user!.name} has started work on "${booking.job.title}".`,
      link: `/customer/jobs/${booking.jobId}`,
    });

    res.json({ booking: updated });
  }
);

// WORKER: Mark task completed (awaits customer confirmation or marks completedAt)
router.post(
  '/:id/worker-complete',
  requireRole('WORKER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const bookingId = String(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { job: true, customer: true },
    });

    if (!booking || booking.workerId !== req.user!.workerProfileId) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (!['CONFIRMED', 'IN_PROGRESS'].includes(booking.status)) {
      res.status(400).json({ error: 'Booking cannot be marked complete in its current state.' });
      return;
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { completedAt: new Date() },
    });

    await createNotification({
      userId: booking.customer.userId,
      type: 'WORKER_COMPLETED',
      title: 'Task Marked Complete',
      message: `${req.user!.name} marked "${booking.job.title}" as completed. Please confirm completion & leave a review.`,
      link: `/customer/jobs/${booking.jobId}`,
    });

    res.json({ booking: updated });
  }
);

// CUSTOMER: Confirm completion -> COMPLETED
router.post(
  '/:id/confirm-complete',
  requireRole('CUSTOMER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const bookingId = String(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { job: true, worker: true },
    });

    if (!booking || booking.customerId !== req.user!.customerProfileId) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (!['CONFIRMED', 'IN_PROGRESS'].includes(booking.status)) {
      res.status(400).json({ error: 'Booking is already completed or closed.' });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: 'COMPLETED',
          completedAt: booking.completedAt ?? new Date(),
          customerConfirmedAt: new Date(),
        },
      });
      await tx.job.update({
        where: { id: booking.jobId },
        data: { status: 'COMPLETED' },
      });
      await tx.workerProfile.update({
        where: { id: booking.workerId },
        data: { totalJobsCompleted: { increment: 1 } },
      });
      return b;
    });

    await createNotification({
      userId: booking.worker.userId,
      type: 'JOB_COMPLETED',
      title: 'Job Confirmed Complete!',
      message: `${req.user!.name} confirmed completion of "${booking.job.title}".`,
      link: '/worker/history',
    });

    res.json({ booking: updated });
  }
);

const paymentUpdateSchema = z.object({
  finalAgreedAmount: z.number().int().min(100).max(200000).optional(),
  paymentMethod: z.enum(['CASH', 'UPI_DIRECT', 'BANK_TRANSFER', 'RAZORPAY']).optional(),
  paymentStatus: z.enum(['PENDING', 'AGREED', 'PAID_DIRECTLY', 'REFUNDED']).optional(),
});

// Update direct payment agreement / status
router.patch(
  '/:id/payment',
  validateBody(paymentUpdateSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const bookingId = String(req.params.id);
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });

    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const isParty =
      booking.customerId === req.user!.customerProfileId ||
      booking.workerId === req.user!.workerProfileId;
    if (!isParty && req.user!.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }

    const data = req.body as z.infer<typeof paymentUpdateSchema>;
    if (data.paymentMethod === 'RAZORPAY') {
      res.status(400).json({
        error:
          'Razorpay online checkout is not configured yet. Please select Cash, UPI Direct, or Bank Transfer.',
      });
      return;
    }

    const payment = await prisma.payment.update({
      where: { bookingId },
      data: {
        ...(data.finalAgreedAmount !== undefined
          ? { finalAgreedAmount: data.finalAgreedAmount }
          : {}),
        ...(data.paymentMethod
          ? { paymentMethod: data.paymentMethod as PaymentMethod }
          : {}),
        ...(data.paymentStatus
          ? {
              paymentStatus: data.paymentStatus as PaymentStatus,
              paidAt: data.paymentStatus === 'PAID_DIRECTLY' ? new Date() : undefined,
            }
          : {}),
      },
    });

    if (data.finalAgreedAmount !== undefined) {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { agreedAmount: data.finalAgreedAmount },
      });
    }

    res.json({ payment });
  }
);

export default router;
