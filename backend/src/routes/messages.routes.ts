import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createNotification } from '../utils/notify';

const router = Router();

router.use(authenticate);

// List confirmed bookings that have messaging enabled for this user
router.get('/threads', async (req: AuthRequest, res: Response): Promise<void> => {
  const where =
    req.user!.role === 'CUSTOMER'
      ? { customerId: req.user!.customerProfileId! }
      : { workerId: req.user!.workerProfileId! };

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      job: { select: { id: true, title: true, status: true, area: true, city: true } },
      customer: {
        include: { user: { select: { id: true, name: true, profilePicture: true } } },
      },
      worker: {
        include: { user: { select: { id: true, name: true, profilePicture: true } } },
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json({ threads: bookings });
});

// Get messages for a specific confirmed booking
router.get('/booking/:bookingId', async (req: AuthRequest, res: Response): Promise<void> => {
  const bookingId = String(req.params.bookingId);
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      job: { select: { id: true, title: true, status: true } },
      customer: { include: { user: { select: { id: true, name: true, mobile: true } } } },
      worker: { include: { user: { select: { id: true, name: true, mobile: true } } } },
    },
  });

  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  const isParty =
    booking.customer.userId === req.user!.id || booking.worker.userId === req.user!.id;
  if (!isParty && req.user!.role !== 'ADMIN') {
    res.status(403).json({ error: 'Forbidden.' });
    return;
  }

  // Mark incoming messages as read
  await prisma.message.updateMany({
    where: { bookingId, receiverId: req.user!.id, isRead: false },
    data: { isRead: true },
  });

  const messages = await prisma.message.findMany({
    where: { bookingId },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, name: true, role: true, profilePicture: true } },
    },
  });

  res.json({ booking, messages });
});

const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

router.post(
  '/booking/:bookingId',
  validateBody(sendMessageSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const bookingId = String(req.params.bookingId);
    const { content } = req.body as z.infer<typeof sendMessageSchema>;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: true, worker: true, job: true },
    });

    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const isCustomer = booking.customer.userId === req.user!.id;
    const isWorker = booking.worker.userId === req.user!.id;

    if (!isCustomer && !isWorker) {
      res.status(403).json({ error: 'Only booking participants can send messages.' });
      return;
    }

    const receiverId = isCustomer ? booking.worker.userId : booking.customer.userId;

    const message = await prisma.message.create({
      data: {
        bookingId,
        senderId: req.user!.id,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, name: true, role: true, profilePicture: true } },
      },
    });

    await createNotification({
      userId: receiverId,
      type: 'NEW_MESSAGE',
      title: `New message from ${req.user!.name}`,
      message: content.slice(0, 100),
      link: isCustomer ? `/worker/messages?booking=${bookingId}` : `/customer/messages?booking=${bookingId}`,
    });

    res.status(201).json({ message });
  }
);

export default router;
