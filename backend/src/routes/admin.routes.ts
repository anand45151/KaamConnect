import { Router, Response } from 'express';
import { z } from 'zod';
import { ComplaintStatus, DocumentStatus, UserRole, VerificationStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createNotification } from '../utils/notify';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

// Admin Dashboard Statistics & Reports
router.get('/stats', async (_req: AuthRequest, res: Response): Promise<void> => {
  const [
    totalUsers,
    totalCustomers,
    totalWorkers,
    verifiedWorkers,
    pendingVerifications,
    totalJobs,
    openJobs,
    activeBookings,
    completedBookings,
    openComplaints,
    totalCategories,
    recentJobs,
    recentUsers,
    paymentsAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.user.count({ where: { role: 'WORKER' } }),
    prisma.workerProfile.count({ where: { verificationStatus: 'VERIFIED' } }),
    prisma.workerProfile.count({
      where: { verificationStatus: { in: ['PENDING', 'UNDER_REVIEW'] } },
    }),
    prisma.job.count(),
    prisma.job.count({ where: { status: { in: ['OPEN', 'APPLICATIONS_RECEIVED'] } } }),
    prisma.booking.count({ where: { status: { in: ['CONFIRMED', 'IN_PROGRESS'] } } }),
    prisma.booking.count({ where: { status: 'COMPLETED' } }),
    prisma.complaint.count({ where: { status: { in: ['OPEN', 'INVESTIGATING'] } } }),
    prisma.serviceCategory.count(),
    prisma.job.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        customer: { include: { user: { select: { name: true } } } },
      },
    }),
    prisma.user.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true, isSuspended: true },
    }),
    prisma.payment.aggregate({
      _sum: { finalAgreedAmount: true },
    }),
  ]);

  res.json({
    stats: {
      totalUsers,
      totalCustomers,
      totalWorkers,
      verifiedWorkers,
      pendingVerifications,
      totalJobs,
      openJobs,
      activeBookings,
      completedBookings,
      openComplaints,
      totalCategories,
      totalBookingVolumeInr: paymentsAgg._sum.finalAgreedAmount ?? 0,
    },
    recentJobs,
    recentUsers,
  });
});

// Manage Users
router.get('/users', async (req: AuthRequest, res: Response): Promise<void> => {
  const role = req.query.role ? (String(req.query.role) as UserRole) : undefined;
  const users = await prisma.user.findMany({
    where: role ? { role } : {},
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      isActive: true,
      isSuspended: true,
      suspensionReason: true,
      createdAt: true,
      workerProfile: {
        select: { id: true, verificationStatus: true, averageRating: true, totalJobsCompleted: true },
      },
      customerProfile: {
        select: { id: true, defaultCity: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ users });
});

router.patch('/users/:id/suspend', async (req: AuthRequest, res: Response): Promise<void> => {
  const { isSuspended, suspensionReason } = req.body as {
    isSuspended: boolean;
    suspensionReason?: string;
  };
  const userId = String(req.params.id);

  if (userId === req.user!.id) {
    res.status(400).json({ error: 'Cannot suspend your own admin account.' });
    return;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      isSuspended,
      suspensionReason: isSuspended ? suspensionReason || 'Suspended by administrator' : null,
    },
  });

  res.json({ user });
});

// Worker Verification Queue
router.get('/verifications', async (_req: AuthRequest, res: Response): Promise<void> => {
  const workers = await prisma.workerProfile.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, mobile: true, createdAt: true } },
      documents: { orderBy: { uploadedAt: 'desc' } },
      skills: { include: { category: true } },
      serviceAreas: true,
    },
    orderBy: [{ verificationStatus: 'asc' }, { updatedAt: 'desc' }],
  });
  res.json({ workers });
});

router.patch('/verifications/:workerId', async (req: AuthRequest, res: Response): Promise<void> => {
  const workerId = String(req.params.workerId);
  const { status, notes } = req.body as {
    status: VerificationStatus;
    notes?: string;
  };

  const worker = await prisma.$transaction(async (tx) => {
    const updated = await tx.workerProfile.update({
      where: { id: workerId },
      data: {
        verificationStatus: status,
        verificationNotes: notes,
      },
    });

    if (status === 'VERIFIED' || status === 'REJECTED') {
      const docStatus: DocumentStatus = status === 'VERIFIED' ? 'APPROVED' : 'REJECTED';
      await tx.workerDocument.updateMany({
        where: { workerId },
        data: { status: docStatus, adminNotes: notes, reviewedAt: new Date() },
      });
    }

    return updated;
  });

  await createNotification({
    userId: worker.userId,
    type: 'VERIFICATION_UPDATE',
    title: `Verification ${status}`,
    message:
      status === 'VERIFIED'
        ? 'Congratulations! Your worker profile is now verified.'
        : `Your verification status is ${status}.${notes ? ` Note: ${notes}` : ''}`,
    link: '/worker/verification',
  });

  res.json({ worker });
});

// Manage All Jobs
router.get('/jobs', async (_req: AuthRequest, res: Response): Promise<void> => {
  const jobs = await prisma.job.findMany({
    include: {
      category: true,
      customer: { include: { user: { select: { name: true, email: true } } } },
      selectedWorker: { include: { user: { select: { name: true } } } },
      booking: { include: { payment: true } },
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ jobs });
});

// Manage Service Categories
const categorySchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().min(5).max(400),
  iconName: z.string().default('Wrench'),
  baseRateMin: z.number().int().min(50).default(200),
  baseRateMax: z.number().int().min(100).default(1500),
  isActive: z.boolean().optional().default(true),
});

router.get('/categories', async (_req: AuthRequest, res: Response): Promise<void> => {
  const categories = await prisma.serviceCategory.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { jobs: true, workerSkills: true } } },
  });
  res.json({ categories });
});

router.post(
  '/categories',
  validateBody(categorySchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const data = req.body as z.infer<typeof categorySchema>;
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const category = await prisma.serviceCategory.create({
      data: { ...data, slug },
    });
    res.status(201).json({ category });
  }
);

router.patch('/categories/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const category = await prisma.serviceCategory.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json({ category });
});

// Manage Reviews
router.get('/reviews', async (_req: AuthRequest, res: Response): Promise<void> => {
  const reviews = await prisma.review.findMany({
    include: {
      customer: { include: { user: { select: { name: true } } } },
      worker: { include: { user: { select: { name: true } } } },
      booking: { include: { job: { select: { title: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

router.patch('/reviews/:id/visibility', async (req: AuthRequest, res: Response): Promise<void> => {
  const { isHidden } = req.body as { isHidden: boolean };
  const review = await prisma.review.update({
    where: { id: String(req.params.id) },
    data: { isHidden },
  });
  res.json({ review });
});

// Manage Complaints
router.get('/complaints', async (_req: AuthRequest, res: Response): Promise<void> => {
  const complaints = await prisma.complaint.findMany({
    include: {
      reporter: { select: { id: true, name: true, email: true, role: true } },
      reportedUser: { select: { id: true, name: true, email: true, role: true } },
      booking: { include: { job: { select: { title: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ complaints });
});

router.patch('/complaints/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const { status, adminNotes, resolution } = req.body as {
    status: ComplaintStatus;
    adminNotes?: string;
    resolution?: string;
  };
  const complaint = await prisma.complaint.update({
    where: { id: String(req.params.id) },
    data: { status, adminNotes, resolution },
  });

  await createNotification({
    userId: complaint.reporterId,
    type: 'COMPLAINT_UPDATE',
    title: `Complaint ${status}`,
    message: resolution || `Your complaint "${complaint.subject}" status is now ${status}.`,
    link: '/settings',
  });

  res.json({ complaint });
});

// Platform Settings
router.get('/settings', async (_req: AuthRequest, res: Response): Promise<void> => {
  const settings = await prisma.platformSetting.findMany();
  res.json({ settings });
});

router.put('/settings', async (req: AuthRequest, res: Response): Promise<void> => {
  const entries = req.body as Record<string, string>;
  await Promise.all(
    Object.entries(entries).map(([key, value]) =>
      prisma.platformSetting.upsert({
        where: { key },
        create: { key, value: String(value) },
        update: { value: String(value) },
      })
    )
  );
  const settings = await prisma.platformSetting.findMany();
  res.json({ settings });
});

export default router;
