import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding KaamConnect database...');

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  // 1. Service Categories
  const categoriesData = [
    {
      name: 'Home Cleaning',
      slug: 'home-cleaning',
      description: 'Deep house cleaning, bathroom sanitization, kitchen degreasing, and sofa shampooing.',
      iconName: 'Sparkles',
      baseRateMin: 350,
      baseRateMax: 2500,
    },
    {
      name: 'Plumbing',
      slug: 'plumbing',
      description: 'Tap repair, pipe leakage, overhead tank cleaning, sink & bathroom fittings.',
      iconName: 'Droplets',
      baseRateMin: 250,
      baseRateMax: 1800,
    },
    {
      name: 'Electrical',
      slug: 'electrical',
      description: 'Switchboard repair, fan & geyser installation, MCB trips, and inverter wiring.',
      iconName: 'Zap',
      baseRateMin: 250,
      baseRateMax: 2000,
    },
    {
      name: 'Appliance Repair',
      slug: 'appliance-repair',
      description: 'AC servicing & gas refill, washing machine, refrigerator, and RO water purifier repair.',
      iconName: 'Wrench',
      baseRateMin: 400,
      baseRateMax: 3000,
    },
    {
      name: 'Carpentry',
      slug: 'carpentry',
      description: 'Furniture assembly, door lock repair, cupboard hinges, and modular kitchen fixes.',
      iconName: 'Hammer',
      baseRateMin: 300,
      baseRateMax: 2500,
    },
    {
      name: 'Home Cooking',
      slug: 'home-cooking',
      description: 'Daily home-style vegetarian & non-vegetarian meal preparation and tiffin cooking.',
      iconName: 'UtensilsCrossed',
      baseRateMin: 500,
      baseRateMax: 3500,
    },
    {
      name: 'Painting',
      slug: 'painting',
      description: 'Interior wall painting, dampness waterproofing, and texture touch-ups.',
      iconName: 'Paintbrush',
      baseRateMin: 800,
      baseRateMax: 12000,
    },
    {
      name: 'Gardening & Lawn',
      slug: 'gardening',
      description: 'Balcony garden setup, plant pruning, potting, and terrace lawn maintenance.',
      iconName: 'Sprout',
      baseRateMin: 300,
      baseRateMax: 1500,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  // 2. Demo Admin Account
  await prisma.user.upsert({
    where: { email: 'admin@kaamconnect.in' },
    update: {},
    create: {
      name: 'Arjun Mehta (Admin)',
      email: 'admin@kaamconnect.in',
      mobile: '9820000001',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // 3. Demo Customer Account
  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@kaamconnect.in' },
    update: {},
    create: {
      name: 'Priya Sharma',
      email: 'customer@kaamconnect.in',
      mobile: '9820011223',
      passwordHash,
      role: 'CUSTOMER',
      customerProfile: {
        create: {
          defaultCity: 'Mumbai',
          defaultPincode: '400053',
          bio: 'Working parent looking for reliable household help in Andheri West.',
          addresses: {
            create: [
              {
                label: 'Home',
                addressLine: 'Flat 402, Sea Breeze CHS, Lokhandwala Complex',
                landmark: 'Near Infinity Mall',
                area: 'Andheri West',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400053',
                isDefault: true,
              },
              {
                label: 'Parents Home',
                addressLine: 'B-12, Green Park Residency, Koregaon Park',
                landmark: 'Opposite Osho Teerth',
                area: 'Koregaon Park',
                city: 'Pune',
                state: 'Maharashtra',
                pincode: '411001',
                isDefault: false,
              },
            ],
          },
        },
      },
    },
    include: { customerProfile: true },
  });

  // 4. Demo Worker Account (Verified)
  const workerUser = await prisma.user.upsert({
    where: { email: 'worker@kaamconnect.in' },
    update: {},
    create: {
      name: 'Rajesh Kumar',
      email: 'worker@kaamconnect.in',
      mobile: '9820099887',
      passwordHash,
      role: 'WORKER',
      workerProfile: {
        create: {
          bio: 'Certified electrician and plumbing specialist with 7+ years of residential service experience across Western Suburbs.',
          experienceYears: 7,
          hourlyRate: 350,
          dailyRate: 1600,
          isAvailable: true,
          verificationStatus: 'VERIFIED',
          averageRating: 4.8,
          totalReviews: 1,
          totalJobsCompleted: 1,
          skills: {
            create: [
              {
                categoryId: categories['electrical'],
                skillName: 'Switchboard, Fan & Inverter Wiring',
                qualification: 'ITI Electrician Diploma',
                experienceYears: 7,
              },
              {
                categoryId: categories['plumbing'],
                skillName: 'Tap, Pipe & Geyser Fitting',
                qualification: 'Certified Residential Plumber',
                experienceYears: 5,
              },
            ],
          },
          serviceAreas: {
            create: [
              { city: 'Mumbai', area: 'Andheri West', pincode: '400053', radiusKm: 10 },
              { city: 'Mumbai', area: 'Bandra West', pincode: '400050', radiusKm: 8 },
            ],
          },
          documents: {
            create: [
              {
                docType: 'AADHAAR',
                docNumberMasked: 'XXXX-XXXX-4821',
                fileUrl: '/uploads/sample-aadhaar.pdf',
                status: 'APPROVED',
              },
            ],
          },
        },
      },
    },
    include: { workerProfile: true },
  });

  // 5. Additional Demo Worker (Pending Verification)
  await prisma.user.upsert({
    where: { email: 'sunita.worker@kaamconnect.in' },
    update: {},
    create: {
      name: 'Sunita Devi',
      email: 'sunita.worker@kaamconnect.in',
      mobile: '9811122334',
      passwordHash,
      role: 'WORKER',
      workerProfile: {
        create: {
          bio: 'Experienced home cook and deep-cleaning specialist.',
          experienceYears: 5,
          hourlyRate: 300,
          dailyRate: 1200,
          isAvailable: true,
          verificationStatus: 'UNDER_REVIEW',
          skills: {
            create: [
              {
                categoryId: categories['home-cleaning'],
                skillName: 'Kitchen & Full Home Deep Cleaning',
                experienceYears: 5,
              },
              {
                categoryId: categories['home-cooking'],
                skillName: 'North & South Indian Home Meals',
                experienceYears: 5,
              },
            ],
          },
          serviceAreas: {
            create: [
              { city: 'Mumbai', area: 'Andheri West', pincode: '400053', radiusKm: 8 },
            ],
          },
          documents: {
            create: [
              {
                docType: 'PAN',
                docNumberMasked: 'ABCDE1234F',
                fileUrl: '/uploads/sample-pan.pdf',
                status: 'PENDING',
              },
            ],
          },
        },
      },
    },
  });

  const customerId = customerUser.customerProfile!.id;
  const workerId = workerUser.workerProfile!.id;

  // 6. Sample Jobs (only create if none exist)
  const existingJobs = await prisma.job.count();
  if (existingJobs === 0) {
    const tomorrow = new Date(Date.now() + 86400000);
    const nextWeek = new Date(Date.now() + 5 * 86400000);

    await prisma.job.create({
      data: {
        customerId,
        categoryId: categories['electrical'],
        title: 'Ceiling Fan & LED Tube Light Installation in 2 Bedrooms',
        description:
          'Need an experienced electrician to install 2 new BLDC ceiling fans and replace 3 LED battens. Basic ladder and wiring tools required.',
        city: 'Mumbai',
        area: 'Andheri West',
        pincode: '400053',
        fullAddress: 'Flat 402, Sea Breeze CHS, Lokhandwala Complex, Andheri West, Mumbai 400053',
        preferredDate: tomorrow,
        preferredTime: '10:00 AM - 12:30 PM',
        budgetMin: 600,
        budgetMax: 950,
        urgency: 'URGENT',
        additionalInstructions: 'Please call 15 mins before arriving at the society gate.',
        status: 'OPEN',
      },
    });

    await prisma.job.create({
      data: {
        customerId,
        categoryId: categories['home-cleaning'],
        title: '2BHK Kitchen & 2 Bathrooms Deep Sanitization',
        description:
          'Looking for thorough chimney degreasing, kitchen tile scrubbing, and bathroom descaling before guests arrive.',
        city: 'Mumbai',
        area: 'Andheri West',
        pincode: '400053',
        fullAddress: 'Flat 402, Sea Breeze CHS, Lokhandwala Complex, Andheri West, Mumbai 400053',
        preferredDate: nextWeek,
        preferredTime: '09:00 AM - 01:00 PM',
        budgetMin: 1200,
        budgetMax: 1800,
        urgency: 'NORMAL',
        status: 'OPEN',
      },
    });

    await prisma.job.create({
      data: {
        customerId,
        categoryId: categories['appliance-repair'],
        title: 'Split AC General Servicing & Filter Cleaning',
        description:
          '1.5 Ton Voltas Split AC cooling is slightly low. Need indoor/outdoor jet wash servicing.',
        city: 'Bengaluru',
        area: 'Indiranagar',
        pincode: '560038',
        fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
        preferredDate: tomorrow,
        preferredTime: '03:00 PM - 05:00 PM',
        budgetMin: 550,
        budgetMax: 900,
        urgency: 'NORMAL',
        status: 'OPEN',
      },
    });

    // Completed Job + Booking + Review for realistic history
    const completedJob = await prisma.job.create({
      data: {
        customerId,
        categoryId: categories['plumbing'],
        title: 'Kitchen Sink Tap Replacement & Leak Fix',
        description: 'Replaced leaking mixer tap and sealed under-sink drain pipe.',
        city: 'Mumbai',
        area: 'Andheri West',
        pincode: '400053',
        fullAddress: 'Flat 402, Sea Breeze CHS, Lokhandwala Complex, Andheri West, Mumbai 400053',
        preferredDate: new Date(Date.now() - 3 * 86400000),
        preferredTime: '11:00 AM - 01:00 PM',
        budgetMin: 400,
        budgetMax: 700,
        urgency: 'NORMAL',
        status: 'COMPLETED',
        selectedWorkerId: workerId,
      },
    });

    const completedBooking = await prisma.booking.create({
      data: {
        jobId: completedJob.id,
        customerId,
        workerId,
        agreedAmount: 550,
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 3 * 86400000),
        completedAt: new Date(Date.now() - 3 * 86400000 + 3600000),
        customerConfirmedAt: new Date(Date.now() - 3 * 86400000 + 4000000),
        payment: {
          create: {
            estimatedBudgetMin: 400,
            estimatedBudgetMax: 700,
            finalAgreedAmount: 550,
            paymentMethod: 'UPI_DIRECT',
            paymentStatus: 'PAID_DIRECTLY',
            paidAt: new Date(Date.now() - 3 * 86400000 + 4000000),
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: completedBooking.id,
        customerId,
        workerId,
        rating: 5,
        comment: 'Rajesh arrived on time, fixed the kitchen tap cleanly, and charged fairly.',
      },
    });
  }

  // 7. Default Platform Settings
  await prisma.platformSetting.upsert({
    where: { key: 'platformName' },
    update: {},
    create: { key: 'platformName', value: 'KaamConnect' },
  });
  await prisma.platformSetting.upsert({
    where: { key: 'supportEmail' },
    update: {},
    create: { key: 'supportEmail', value: 'support@kaamconnect.in' },
  });
  await prisma.platformSetting.upsert({
    where: { key: 'defaultCity' },
    update: {},
    create: { key: 'defaultCity', value: 'Mumbai' },
  });

  console.log('Seed completed! Demo accounts:');
  console.log('  Customer: customer@kaamconnect.in / Demo@123');
  console.log('  Worker:   worker@kaamconnect.in / Demo@123');
  console.log('  Admin:    admin@kaamconnect.in / Demo@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
