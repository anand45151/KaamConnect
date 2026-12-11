import { Router, Response } from 'express';
import { z } from 'zod';
import { JobStatus, JobUrgency } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { computeLocationMatchScore } from '../utils/location';
import { createNotification } from '../utils/notify';

const router = Router();

router.use(authenticate);

const createJobSchema = z.object({
  title: z.string().min(4).max(120),
  categoryId: z.string().min(1),
  description: z.string().min(10).max(2000),
  mediaUrls: z.array(z.string()).max(6).optional().default([]),
  city: z.string().min(2).max(80),
  area: z.string().min(2).max(80),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian PIN code required'),
  fullAddress: z.string().min(5).max(300),
  preferredDate: z.string().min(1),
  preferredTime: z.string().min(1).max(60),
  budgetMin: z.number().int().min(100).max(200000),
  budgetMax: z.number().int().min(100).max(200000),
  urgency: z.enum(['NORMAL', 'URGENT', 'EMERGENCY']).default('NORMAL'),
  additionalInstructions: z.string().max(1000).optional().nullable(),
  isDraft: z.boolean().optional().default(false),
});

// CUSTOMER: Create a new job
router.post(
  '/',
  requireRole('CUSTOMER'),
  validateBody(createJobSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const data = req.body as z.infer<typeof createJobSchema>;

    if (data.budgetMax < data.budgetMin) {
      res.status(400).json({ error: 'Maximum budget must be at least minimum budget.' });
      return;
    }

    const job = await prisma.job.create({
      data: {
        customerId: req.user!.customerProfileId!,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        mediaUrls: data.mediaUrls,
        city: data.city,
        area: data.area,
        pincode: data.pincode,
        fullAddress: data.fullAddress,
        preferredDate: new Date(data.preferredDate),
        preferredTime: data.preferredTime,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        urgency: data.urgency as JobUrgency,
        additionalInstructions: data.additionalInstructions,
        status: data.isDraft ? 'DRAFT' : 'OPEN',
      },
      include: { category: true },
    });

    // Notify eligible workers in the matching city/category
    if (job.status === 'OPEN') {
      const matchingWorkers = await prisma.workerProfile.findMany({
        where: {
          isAvailable: true,
          user: { isActive: true, isSuspended: false },
          OR: [
            { serviceAreas: { some: { city: { equals: job.city, mode: 'insensitive' } } } },
            { serviceAreas: { some: { pincode: job.pincode } } },
          ],
        },
        select: { userId: true },
        take: 25,
      });

      await Promise.all(
        matchingWorkers.map((w) =>
          createNotification({
            userId: w.userId,
            type: 'NEW_JOB',
            title: `New ${job.category.name} job in ${job.area}, ${job.city}`,
            message: `${job.title} • Budget ₹${job.budgetMin}–₹${job.budgetMax}`,
            link: `/worker/jobs/${job.id}`,
          })
        )
      );
    }

    res.status(201).json({ job });
  }
);

// CUSTOMER: Get my posted jobs
router.get(
  '/my',
  requireRole('CUSTOMER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const status = req.query.status ? String(req.query.status) : undefined;
    const jobs = await prisma.job.findMany({
      where: {
        customerId: req.user!.customerProfileId!,
        ...(status ? { status: status as JobStatus } : {}),
      },
      include: {
        category: true,
        applications: {
          include: {
            worker: {
              include: {
                user: { select: { id: true, name: true, profilePicture: true } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        booking: {
          include: {
            worker: {
              include: {
                user: { select: { id: true, name: true, mobile: true, profilePicture: true } },
              },
            },
            payment: true,
            review: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ jobs });
  }
);

// WORKER: Browse available jobs with search & location filters
router.get(
  '/available',
  requireRole('WORKER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const workerId = req.user!.workerProfileId!;
    const { categoryId, city, area, pincode, minBudget, maxBudget, date, urgency, q } =
      req.query;

    const worker = await prisma.workerProfile.findUnique({
      where: { id: workerId },
      include: { serviceAreas: true, skills: true },
    });

    const jobs = await prisma.job.findMany({
      where: {
        status: { in: ['OPEN', 'APPLICATIONS_RECEIVED'] },
        selectedWorkerId: null,
        ...(categoryId ? { categoryId: String(categoryId) } : {}),
        ...(city ? { city: { contains: String(city), mode: 'insensitive' } } : {}),
        ...(area ? { area: { contains: String(area), mode: 'insensitive' } } : {}),
        ...(pincode ? { pincode: String(pincode) } : {}),
        ...(urgency ? { urgency: String(urgency) as JobUrgency } : {}),
        ...(minBudget ? { budgetMax: { gte: Number(minBudget) } } : {}),
        ...(maxBudget ? { budgetMin: { lte: Number(maxBudget) } } : {}),
        ...(date
          ? {
              preferredDate: {
                gte: new Date(String(date)),
                lt: new Date(new Date(String(date)).getTime() + 86400000),
              },
            }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: String(q), mode: 'insensitive' } },
                { description: { contains: String(q), mode: 'insensitive' } },
                { area: { contains: String(q), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        customer: {
          include: {
            user: { select: { name: true } },
          },
        },
        applications: {
          where: { workerId },
          select: { id: true, status: true, proposedAmount: true },
        },
        _count: { select: { applications: true } },
      },
      orderBy: [{ urgency: 'desc' }, { createdAt: 'desc' }],
    });

    // Strip fullAddress & sensitive customer info from public job browsing
    const safeJobs = jobs.map((job) => {
      const areaScores = (worker?.serviceAreas ?? []).map((a) =>
        computeLocationMatchScore({ city: job.city, area: job.area, pincode: job.pincode }, a)
      );
      const locationScore = areaScores.length > 0 ? Math.max(...areaScores) : 0;
      const { fullAddress: _fullAddress, ...rest } = job;
      return {
        ...rest,
        locationScore,
        hasApplied: job.applications.length > 0,
        myApplication: job.applications[0] ?? null,
      };
    });

    res.json({ jobs: safeJobs });
  }
);

// SHARED: Job Details (respects privacy for workers not yet confirmed)
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const jobId = String(req.params.id);
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      category: true,
      customer: {
        include: {
          user: {
            select: { id: true, name: true, mobile: true, email: true, profilePicture: true },
          },
        },
      },
      applications: {
        include: {
          worker: {
            include: {
              user: { select: { id: true, name: true, profilePicture: true } },
              skills: { include: { category: true } },
              serviceAreas: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      booking: {
        include: {
          worker: {
            include: {
              user: { select: { id: true, name: true, mobile: true, profilePicture: true } },
            },
          },
          payment: true,
          review: true,
        },
      },
    },
  });

  if (!job) {
    res.status(404).json({ error: 'Job not found.' });
    return;
  }

  const isOwnerCustomer =
    req.user!.role === 'CUSTOMER' && job.customerId === req.user!.customerProfileId;
  const isAdmin = req.user!.role === 'ADMIN';
  const isConfirmedWorker =
    req.user!.role === 'WORKER' &&
    job.selectedWorkerId === req.user!.workerProfileId &&
    job.booking !== null;

  if (isOwnerCustomer || isAdmin || isConfirmedWorker) {
    res.json({ job });
    return;
  }

  // For browsing workers: hide fullAddress, other workers' applications, and customer contact details
  const { fullAddress: _hiddenAddr, applications, customer, ...safeJob } = job;
  const myApplication = applications.find(
    (a) => a.workerId === req.user!.workerProfileId
  );

  res.json({
    job: {
      ...safeJob,
      customer: {
        id: customer.id,
        user: { name: customer.user.name, profilePicture: customer.user.profilePicture },
      },
      myApplication: myApplication ?? null,
    },
  });
});

// CUSTOMER: Publish draft or cancel job
router.patch(
  '/:id/status',
  requireRole('CUSTOMER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const jobId = String(req.params.id);
    const { status } = req.body as { status: 'OPEN' | 'CANCELLED' };

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.customerId !== req.user!.customerProfileId) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }

    if (status === 'CANCELLED' && ['COMPLETED', 'CANCELLED'].includes(job.status)) {
      res.status(400).json({ error: 'This job cannot be cancelled.' });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedJob = await tx.job.update({
        where: { id: jobId },
        data: { status },
      });

      if (status === 'CANCELLED') {
        await tx.booking.updateMany({
          where: { jobId, status: { in: ['CONFIRMED', 'IN_PROGRESS'] } },
          data: { status: 'CANCELLED', cancellationReason: 'Cancelled by customer' },
        });
        await tx.jobApplication.updateMany({
          where: { jobId, status: 'PENDING' },
          data: { status: 'REJECTED' },
        });
      }

      return updatedJob;
    });

    if (status === 'CANCELLED' && job.selectedWorkerId) {
      const worker = await prisma.workerProfile.findUnique({
        where: { id: job.selectedWorkerId },
      });
      if (worker) {
        await createNotification({
          userId: worker.userId,
          type: 'JOB_CANCELLED',
          title: 'Job Cancelled',
          message: `The customer cancelled "${job.title}".`,
          link: '/worker/accepted-jobs',
        });
      }
    }

    res.json({ job: updated });
  }
);

const applySchema = z.object({
  proposedAmount: z.number().int().min(100).max(200000),
  coverMessage: z.string().min(5).max(800),
});

// WORKER: Apply for a job
router.post(
  '/:id/apply',
  requireRole('WORKER'),
  validateBody(applySchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const jobId = String(req.params.id);
    const workerId = req.user!.workerProfileId!;
    const { proposedAmount, coverMessage } = req.body as z.infer<typeof applySchema>;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { customer: true },
    });

    if (!job) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }

    if (!['OPEN', 'APPLICATIONS_RECEIVED'].includes(job.status) || job.selectedWorkerId) {
      res.status(400).json({ error: 'This job is no longer accepting applications.' });
      return;
    }

    const existing = await prisma.jobApplication.findUnique({
      where: { jobId_workerId: { jobId, workerId } },
    });

    if (existing) {
      res.status(409).json({ error: 'You have already applied for this job.' });
      return;
    }

    const application = await prisma.$transaction(async (tx) => {
      const app = await tx.jobApplication.create({
        data: {
          jobId,
          workerId,
          proposedAmount,
          coverMessage,
          status: 'PENDING',
        },
      });

      if (job.status === 'OPEN') {
        await tx.job.update({
          where: { id: jobId },
          data: { status: 'APPLICATIONS_RECEIVED' },
        });
      }

      return app;
    });

    await createNotification({
      userId: job.customer.userId,
      type: 'NEW_APPLICATION',
      title: 'New Worker Application',
      message: `${req.user!.name} applied for "${job.title}" with quote ₹${proposedAmount}.`,
      link: `/customer/jobs/${job.id}`,
    });

    res.status(201).json({ application });
  }
);

// WORKER: Accept an open job directly (if customer hasn't assigned anyone yet)
router.post(
  '/:id/accept',
  requireRole('WORKER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const jobId = String(req.params.id);
    const workerId = req.user!.workerProfileId!;

    try {
      const result = await prisma.$transaction(async (tx) => {
        const job = await tx.job.findUnique({
          where: { id: jobId },
          include: { customer: true },
        });

        if (!job) {
          throw Object.assign(new Error('Job not found.'), { status: 404 });
        }

        if (
          job.selectedWorkerId !== null ||
          !['OPEN', 'APPLICATIONS_RECEIVED'].includes(job.status)
        ) {
          throw Object.assign(
            new Error('This job has already been assigned to another worker.'),
            { status: 409 }
          );
        }

        // Atomic conditional update to prevent race-condition double acceptance
        const updatedCount = await tx.job.updateMany({
          where: {
            id: jobId,
            selectedWorkerId: null,
            status: { in: ['OPEN', 'APPLICATIONS_RECEIVED'] },
          },
          data: {
            selectedWorkerId: workerId,
            status: 'CONFIRMED',
          },
        });

        if (updatedCount.count === 0) {
          throw Object.assign(
            new Error('This job was just claimed by another worker.'),
            { status: 409 }
          );
        }

        const agreedAmount = Math.round((job.budgetMin + job.budgetMax) / 2);

        const booking = await tx.booking.create({
          data: {
            jobId,
            customerId: job.customerId,
            workerId,
            agreedAmount,
            status: 'CONFIRMED',
            payment: {
              create: {
                estimatedBudgetMin: job.budgetMin,
                estimatedBudgetMax: job.budgetMax,
                finalAgreedAmount: agreedAmount,
                paymentMethod: 'CASH',
                paymentStatus: 'AGREED',
              },
            },
          },
        });

        await tx.jobApplication.upsert({
          where: { jobId_workerId: { jobId, workerId } },
          create: {
            jobId,
            workerId,
            proposedAmount: agreedAmount,
            coverMessage: 'Accepted job directly at estimated budget.',
            status: 'ACCEPTED',
          },
          update: { status: 'ACCEPTED' },
        });

        await tx.jobApplication.updateMany({
          where: { jobId, workerId: { not: workerId }, status: 'PENDING' },
          data: { status: 'REJECTED' },
        });

        return { job, booking };
      });

      await createNotification({
        userId: result.job.customer.userId,
        type: 'JOB_ACCEPTED',
        title: 'Worker Accepted Your Job!',
        message: `${req.user!.name} accepted "${result.job.title}". Booking confirmed!`,
        link: `/customer/jobs/${result.job.id}`,
      });

      res.status(201).json({ booking: result.booking });
    } catch (err: unknown) {
      const error = err as Error & { status?: number };
      res.status(error.status || 500).json({ error: error.message });
    }
  }
);

// CUSTOMER: Select/Accept a worker application (confirms booking)
router.post(
  '/:id/applications/:appId/select',
  requireRole('CUSTOMER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const jobId = String(req.params.id);
    const appId = String(req.params.appId);
    const customerId = req.user!.customerProfileId!;

    try {
      const result = await prisma.$transaction(async (tx) => {
        const job = await tx.job.findUnique({ where: { id: jobId } });
        if (!job || job.customerId !== customerId) {
          throw Object.assign(new Error('Job not found.'), { status: 404 });
        }

        if (job.selectedWorkerId !== null) {
          throw Object.assign(new Error('A worker has already been selected for this job.'), {
            status: 409,
          });
        }

        const application = await tx.jobApplication.findUnique({
          where: { id: appId },
          include: { worker: true },
        });

        if (!application || application.jobId !== jobId) {
          throw Object.assign(new Error('Application not found.'), { status: 404 });
        }

        await tx.job.update({
          where: { id: jobId },
          data: {
            selectedWorkerId: application.workerId,
            status: 'CONFIRMED',
          },
        });

        await tx.jobApplication.update({
          where: { id: appId },
          data: { status: 'ACCEPTED' },
        });

        await tx.jobApplication.updateMany({
          where: { jobId, id: { not: appId }, status: 'PENDING' },
          data: { status: 'REJECTED' },
        });

        const booking = await tx.booking.create({
          data: {
            jobId,
            customerId,
            workerId: application.workerId,
            agreedAmount: application.proposedAmount,
            status: 'CONFIRMED',
            payment: {
              create: {
                estimatedBudgetMin: job.budgetMin,
                estimatedBudgetMax: job.budgetMax,
                finalAgreedAmount: application.proposedAmount,
                paymentMethod: 'CASH',
                paymentStatus: 'AGREED',
              },
            },
          },
        });

        return { job, application, booking };
      });

      await Promise.all([
        createNotification({
          userId: result.application.worker.userId,
          type: 'BOOKING_CONFIRMED',
          title: 'Booking Confirmed!',
          message: `You were selected for "${result.job.title}" at ₹${result.application.proposedAmount}.`,
          link: `/worker/accepted-jobs`,
        }),
        createNotification({
          userId: req.user!.id,
          type: 'BOOKING_CONFIRMED',
          title: 'Booking Confirmed',
          message: `Your booking for "${result.job.title}" is confirmed.`,
          link: `/customer/jobs/${result.job.id}`,
        }),
      ]);

      res.json({ booking: result.booking });
    } catch (err: unknown) {
      const error = err as Error & { status?: number };
      res.status(error.status || 500).json({ error: error.message });
    }
  }
);

// CUSTOMER: Reject a worker application
router.post(
  '/:id/applications/:appId/reject',
  requireRole('CUSTOMER'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const jobId = String(req.params.id);
    const appId = String(req.params.appId);

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.customerId !== req.user!.customerProfileId) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }

    const updated = await prisma.jobApplication.update({
      where: { id: appId },
      data: { status: 'REJECTED' },
      include: { worker: true },
    });

    await createNotification({
      userId: updated.worker.userId,
      type: 'APPLICATION_REJECTED',
      title: 'Application Update',
      message: `Your application for "${job.title}" was not selected.`,
      link: '/worker/applications',
    });

    res.json({ application: updated });
  }
);

export default router;
