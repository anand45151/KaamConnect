import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { computeLocationMatchScore } from '../utils/location';

const router = Router();

router.use(authenticate, requireRole('WORKER'));

function calculateProfileCompletion(worker: {
  bio: string | null;
  hourlyRate: number;
  skills: unknown[];
  serviceAreas: unknown[];
  documents: unknown[];
  user: { profilePicture: string | null };
}): number {
  let score = 20; // Base account registration
  if (worker.bio && worker.bio.trim().length > 10) score += 15;
  if (worker.hourlyRate > 0) score += 10;
  if (worker.skills.length > 0) score += 20;
  if (worker.serviceAreas.length > 0) score += 15;
  if (worker.documents.length > 0) score += 15;
  if (worker.user.profilePicture) score += 5;
  return Math.min(100, score);
}

router.get('/dashboard', async (req: AuthRequest, res: Response): Promise<void> => {
  const workerId = req.user!.workerProfileId!;

  const [
    worker,
    acceptedBookings,
    pendingApplicationsCount,
    completedBookings,
    openJobs,
    unreadNotifications,
  ] = await Promise.all([
    prisma.workerProfile.findUnique({
      where: { id: workerId },
      include: {
        user: { select: { id: true, name: true, email: true, mobile: true, profilePicture: true } },
        skills: { include: { category: true } },
        serviceAreas: true,
        documents: true,
        reviewsReceived: {
          where: { isHidden: false },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            customer: { include: { user: { select: { name: true } } } },
          },
        },
      },
    }),
    prisma.booking.findMany({
      where: { workerId, status: { in: ['CONFIRMED', 'IN_PROGRESS'] } },
      include: {
        job: { include: { category: true } },
        customer: { include: { user: { select: { id: true, name: true, mobile: true, profilePicture: true } } } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.jobApplication.count({
      where: { workerId, status: 'PENDING' },
    }),
    prisma.booking.findMany({
      where: { workerId, status: 'COMPLETED' },
      include: { payment: true },
    }),
    prisma.job.findMany({
      where: {
        status: { in: ['OPEN', 'APPLICATIONS_RECEIVED'] },
        selectedWorkerId: null,
      },
      include: {
        category: true,
        applications: { where: { workerId }, select: { id: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
    }),
    prisma.notification.count({
      where: { userId: req.user!.id, isRead: false },
    }),
  ]);

  if (!worker) {
    res.status(404).json({ error: 'Worker profile not found.' });
    return;
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  let dailyEarnings = 0;
  let monthlyEarnings = 0;
  let totalEarnings = 0;

  for (const b of completedBookings) {
    const amount = b.payment?.finalAgreedAmount ?? b.agreedAmount;
    totalEarnings += amount;
    const doneDate = b.completedAt ?? b.updatedAt;
    if (doneDate >= startOfDay) dailyEarnings += amount;
    if (doneDate >= startOfMonth) monthlyEarnings += amount;
  }

  // Match nearby jobs (hide fullAddress & customer contact)
  const workerCategoryIds = new Set(worker.skills.map((s) => s.categoryId));
  const nearbyJobs = openJobs
    .map((job) => {
      const areaScores = worker.serviceAreas.map((a) =>
        computeLocationMatchScore({ city: job.city, area: job.area, pincode: job.pincode }, a)
      );
      const locationScore = areaScores.length > 0 ? Math.max(...areaScores) : 20;
      const categoryMatch = workerCategoryIds.size === 0 || workerCategoryIds.has(job.categoryId);
      const { fullAddress: _hidden, ...safeJob } = job;
      return {
        ...safeJob,
        locationScore,
        categoryMatch,
        hasApplied: job.applications.length > 0,
      };
    })
    .filter((j) => j.locationScore > 0)
    .sort((a, b) => b.locationScore - a.locationScore)
    .slice(0, 6);

  res.json({
    worker,
    profileCompletion: calculateProfileCompletion(worker),
    stats: {
      acceptedJobsCount: acceptedBookings.length,
      pendingApplicationsCount,
      completedJobsCount: completedBookings.length,
      dailyEarnings,
      monthlyEarnings,
      totalEarnings,
      averageRating: worker.averageRating,
      totalReviews: worker.totalReviews,
      unreadNotifications,
    },
    acceptedBookings,
    nearbyJobs,
  });
});

const updateProfileSchema = z.object({
  bio: z.string().max(1000).optional(),
  experienceYears: z.number().int().min(0).max(50).optional(),
  hourlyRate: z.number().int().min(100).max(10000).optional(),
  dailyRate: z.number().int().min(300).max(50000).optional().nullable(),
});

router.patch(
  '/profile',
  validateBody(updateProfileSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const worker = await prisma.workerProfile.update({
      where: { id: req.user!.workerProfileId! },
      data: req.body,
    });
    res.json({ worker });
  }
);

router.patch('/availability', async (req: AuthRequest, res: Response): Promise<void> => {
  const { isAvailable } = req.body as { isAvailable?: boolean };
  const current = await prisma.workerProfile.findUnique({
    where: { id: req.user!.workerProfileId! },
  });
  const nextVal = typeof isAvailable === 'boolean' ? isAvailable : !current?.isAvailable;

  const worker = await prisma.workerProfile.update({
    where: { id: req.user!.workerProfileId! },
    data: { isAvailable: nextVal },
  });

  res.json({ worker });
});

const skillSchema = z.object({
  categoryId: z.string().min(1),
  skillName: z.string().min(2).max(80),
  qualification: z.string().max(120).optional().nullable(),
  experienceYears: z.number().int().min(0).max(50).default(0),
});

router.post(
  '/skills',
  validateBody(skillSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const skill = await prisma.workerSkill.create({
      data: {
        ...req.body,
        workerId: req.user!.workerProfileId!,
      },
      include: { category: true },
    });
    res.status(201).json({ skill });
  }
);

router.delete('/skills/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  await prisma.workerSkill.deleteMany({
    where: { id: String(req.params.id), workerId: req.user!.workerProfileId! },
  });
  res.json({ success: true });
});

const serviceAreaSchema = z.object({
  city: z.string().min(2).max(80),
  area: z.string().min(2).max(80),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit PIN code required'),
  radiusKm: z.number().int().min(1).max(50).default(10),
});

router.post(
  '/service-areas',
  validateBody(serviceAreaSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const area = await prisma.workerServiceArea.create({
      data: {
        ...req.body,
        workerId: req.user!.workerProfileId!,
      },
    });
    res.status(201).json({ area });
  }
);

router.delete('/service-areas/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  await prisma.workerServiceArea.deleteMany({
    where: { id: String(req.params.id), workerId: req.user!.workerProfileId! },
  });
  res.json({ success: true });
});

const documentSchema = z.object({
  docType: z.enum(['AADHAAR', 'PAN', 'VOTER_ID', 'DRIVING_LICENSE', 'SKILL_CERTIFICATE']),
  docNumberMasked: z.string().min(4).max(30),
  fileUrl: z.string().min(1),
});

router.post(
  '/documents',
  validateBody(documentSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const workerId = req.user!.workerProfileId!;
    const doc = await prisma.workerDocument.create({
      data: {
        ...req.body,
        workerId,
        status: 'PENDING',
      },
    });

    await prisma.workerProfile.update({
      where: { id: workerId },
      data: { verificationStatus: 'UNDER_REVIEW' },
    });

    res.status(201).json({ document: doc });
  }
);

router.get('/earnings', async (req: AuthRequest, res: Response): Promise<void> => {
  const bookings = await prisma.booking.findMany({
    where: { workerId: req.user!.workerProfileId!, status: 'COMPLETED' },
    include: {
      job: { include: { category: true } },
      customer: { include: { user: { select: { name: true } } } },
      payment: true,
    },
    orderBy: { completedAt: 'desc' },
  });
  res.json({ bookings });
});

router.get('/applications', async (req: AuthRequest, res: Response): Promise<void> => {
  const applications = await prisma.jobApplication.findMany({
    where: { workerId: req.user!.workerProfileId! },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          city: true,
          area: true,
          pincode: true,
          preferredDate: true,
          preferredTime: true,
          budgetMin: true,
          budgetMax: true,
          urgency: true,
          status: true,
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ applications });
});

export default router;
