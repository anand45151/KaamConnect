import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

// Public/Customer: Find available workers with filters
router.get('/workers', async (req, res: Response): Promise<void> => {
  const { categoryId, city, pincode, availableOnly, q } = req.query;

  const workers = await prisma.workerProfile.findMany({
    where: {
      user: { isActive: true, isSuspended: false },
      ...(availableOnly === 'true' ? { isAvailable: true } : {}),
      ...(categoryId
        ? { skills: { some: { categoryId: String(categoryId) } } }
        : {}),
      ...(city || pincode
        ? {
            serviceAreas: {
              some: {
                ...(city
                  ? { city: { contains: String(city), mode: 'insensitive' } }
                  : {}),
                ...(pincode ? { pincode: String(pincode) } : {}),
              },
            },
          }
        : {}),
      ...(q
        ? {
            OR: [
              { user: { name: { contains: String(q), mode: 'insensitive' } } },
              { bio: { contains: String(q), mode: 'insensitive' } },
              {
                skills: {
                  some: { skillName: { contains: String(q), mode: 'insensitive' } },
                },
              },
            ],
          }
        : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          profilePicture: true,
          createdAt: true,
        },
      },
      skills: { include: { category: true } },
      serviceAreas: true,
      reviewsReceived: {
        where: { isHidden: false },
        orderBy: { createdAt: 'desc' },
        take: 3,
        include: {
          customer: {
            include: { user: { select: { name: true } } },
          },
        },
      },
    },
    orderBy: [{ verificationStatus: 'asc' }, { averageRating: 'desc' }],
  });

  res.json({ workers });
});

router.use(authenticate, requireRole('CUSTOMER'));

router.get('/dashboard', async (req: AuthRequest, res: Response): Promise<void> => {
  const customerId = req.user!.customerProfileId!;

  const [
    customerProfile,
    activeBookings,
    pendingApplicationsCount,
    recentCompleted,
    recommendedWorkers,
    unreadNotifications,
    totalJobsPosted,
  ] = await Promise.all([
    prisma.customerProfile.findUnique({
      where: { id: customerId },
      include: { addresses: true },
    }),
    prisma.booking.findMany({
      where: {
        customerId,
        status: { in: ['CONFIRMED', 'IN_PROGRESS'] },
      },
      include: {
        job: { include: { category: true } },
        worker: { include: { user: { select: { id: true, name: true, mobile: true, profilePicture: true } } } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.jobApplication.count({
      where: {
        status: 'PENDING',
        job: { customerId, status: { in: ['OPEN', 'APPLICATIONS_RECEIVED'] } },
      },
    }),
    prisma.booking.findMany({
      where: { customerId, status: 'COMPLETED' },
      include: {
        job: { include: { category: true } },
        worker: { include: { user: { select: { id: true, name: true, profilePicture: true } } } },
        review: true,
        payment: true,
      },
      orderBy: { completedAt: 'desc' },
      take: 5,
    }),
    prisma.workerProfile.findMany({
      where: {
        isAvailable: true,
        verificationStatus: 'VERIFIED',
        user: { isActive: true, isSuspended: false },
      },
      include: {
        user: { select: { id: true, name: true, profilePicture: true } },
        skills: { include: { category: true } },
        serviceAreas: true,
      },
      orderBy: { averageRating: 'desc' },
      take: 4,
    }),
    prisma.notification.count({
      where: { userId: req.user!.id, isRead: false },
    }),
    prisma.job.count({ where: { customerId } }),
  ]);

  res.json({
    customerProfile,
    stats: {
      totalJobsPosted,
      activeBookingsCount: activeBookings.length,
      pendingApplicationsCount,
      completedJobsCount: recentCompleted.length,
      unreadNotifications,
    },
    activeBookings,
    recentCompleted,
    recommendedWorkers,
  });
});

const addressSchema = z.object({
  label: z.string().min(1).max(40),
  addressLine: z.string().min(5).max(200),
  landmark: z.string().max(120).optional().nullable(),
  area: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80).default('Maharashtra'),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian PIN code required'),
  isDefault: z.boolean().optional(),
});

router.get('/addresses', async (req: AuthRequest, res: Response): Promise<void> => {
  const addresses = await prisma.customerAddress.findMany({
    where: { customerId: req.user!.customerProfileId! },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ addresses });
});

router.post(
  '/addresses',
  validateBody(addressSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const customerId = req.user!.customerProfileId!;
    const data = req.body as z.infer<typeof addressSchema>;

    if (data.isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId },
        data: { isDefault: false },
      });
    }

    const address = await prisma.customerAddress.create({
      data: {
        ...data,
        customerId,
      },
    });

    res.status(201).json({ address });
  }
);

router.delete('/addresses/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  await prisma.customerAddress.deleteMany({
    where: {
      id: String(req.params.id),
      customerId: req.user!.customerProfileId!,
    },
  });
  res.json({ success: true });
});

const profileUpdateSchema = z.object({
  defaultCity: z.string().min(2).optional(),
  defaultPincode: z
    .string()
    .regex(/^[1-9][0-9]{5}$/)
    .optional(),
  bio: z.string().max(500).optional(),
});

router.patch(
  '/profile',
  validateBody(profileUpdateSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const profile = await prisma.customerProfile.update({
      where: { id: req.user!.customerProfileId! },
      data: req.body,
    });
    res.json({ profile });
  }
);

export default router;
