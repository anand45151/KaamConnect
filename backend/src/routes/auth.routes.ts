import { Router, Response } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimit';
import { createNotification } from '../utils/notify';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Valid email is required').toLowerCase(),
  mobile: z
    .string()
    .regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['CUSTOMER', 'WORKER']),
  city: z.string().min(2).optional(),
  pincode: z
    .string()
    .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian PIN code')
    .optional(),
  area: z.string().optional(),
  addressLine: z.string().optional(),
  hourlyRate: z.number().int().min(100).max(10000).optional(),
  experienceYears: z.number().int().min(0).max(50).optional(),
});

const loginSchema = z.object({
  emailOrMobile: z.string().min(3, 'Email or mobile is required'),
  password: z.string().min(1, 'Password is required'),
});

router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  async (req, res: Response): Promise<void> => {
    try {
      const data = req.body as z.infer<typeof registerSchema>;

      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ email: data.email }, { mobile: data.mobile }],
        },
      });

      if (existing) {
        res.status(409).json({
          error:
            existing.email === data.email
              ? 'An account with this email already exists.'
              : 'An account with this mobile number already exists.',
        });
        return;
      }

      const passwordHash = await hashPassword(data.password);

      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            name: data.name,
            email: data.email,
            mobile: data.mobile,
            passwordHash,
            role: data.role as UserRole,
          },
        });

        if (data.role === 'CUSTOMER') {
          const customer = await tx.customerProfile.create({
            data: {
              userId: created.id,
              defaultCity: data.city || 'Mumbai',
              defaultPincode: data.pincode || '400001',
            },
          });

          if (data.addressLine && data.city && data.pincode) {
            await tx.customerAddress.create({
              data: {
                customerId: customer.id,
                label: 'Home',
                addressLine: data.addressLine,
                area: data.area || data.city,
                city: data.city,
                pincode: data.pincode,
                isDefault: true,
              },
            });
          }
        } else {
          const worker = await tx.workerProfile.create({
            data: {
              userId: created.id,
              hourlyRate: data.hourlyRate ?? 300,
              experienceYears: data.experienceYears ?? 1,
              isAvailable: true,
              verificationStatus: 'PENDING',
            },
          });

          if (data.city && data.pincode) {
            await tx.workerServiceArea.create({
              data: {
                workerId: worker.id,
                city: data.city,
                area: data.area || data.city,
                pincode: data.pincode,
                radiusKm: 10,
              },
            });
          }
        }

        return created;
      });

      await createNotification({
        userId: user.id,
        type: 'WELCOME',
        title: 'Welcome to KaamConnect!',
        message:
          user.role === 'WORKER'
            ? 'Complete your skills, service areas, and ID verification to start getting booked.'
            : 'Post your first household task or browse verified local professionals.',
        link: user.role === 'WORKER' ? '/worker/profile' : '/customer/create-job',
      });

      const token = signToken({
        userId: user.id,
        role: user.role,
        email: user.email,
      });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          profilePicture: user.profilePicture,
        },
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  }
);

router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  async (req, res: Response): Promise<void> => {
    try {
      const { emailOrMobile, password } = req.body as z.infer<typeof loginSchema>;
      const identifier = emailOrMobile.trim();

      const user = await prisma.user.findFirst({
        where: {
          OR: [{ email: identifier.toLowerCase() }, { mobile: identifier }],
        },
        include: {
          customerProfile: true,
          workerProfile: true,
        },
      });

      if (!user) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }

      const valid = await comparePassword(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }

      if (!user.isActive) {
        res.status(403).json({ error: 'Account is deactivated.' });
        return;
      }

      if (user.isSuspended) {
        res.status(403).json({
          error: `Account suspended${user.suspensionReason ? `: ${user.suspensionReason}` : '.'}`,
        });
        return;
      }

      const token = signToken({
        userId: user.id,
        role: user.role,
        email: user.email,
      });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          profilePicture: user.profilePicture,
          customerProfile: user.customerProfile,
          workerProfile: user.workerProfile,
        },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Login failed.' });
    }
  }
);

router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      profilePicture: true,
      isActive: true,
      createdAt: true,
      customerProfile: {
        include: { addresses: { orderBy: { isDefault: 'desc' } } },
      },
      workerProfile: {
        include: {
          skills: { include: { category: true } },
          serviceAreas: true,
          documents: true,
        },
      },
    },
  });

  res.json({ user });
});

const updateAccountSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  mobile: z
    .string()
    .regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/)
    .optional(),
  profilePicture: z.string().optional().nullable(),
});

router.patch(
  '/me',
  authenticate,
  validateBody(updateAccountSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const data = req.body as z.infer<typeof updateAccountSchema>;
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        role: true,
        profilePicture: true,
      },
    });
    res.json({ user: updated });
  }
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

router.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const ok = await comparePassword(currentPassword, user.passwordHash);
    if (!ok) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({ message: 'Password updated successfully.' });
  }
);

export default router;
