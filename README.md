# KaamConnect — Household Services Marketplace

**Tagline:** *Find Work. Get Help. Get It Done.*

KaamConnect is a full-stack household services marketplace built for the Indian market, supporting Indian cities, local PIN-code matching, mobile validation, and INR (`₹`) pricing. It connects households/families with verified local service workers across categories such as Home Cleaning, Plumbing, Electrical, Appliance Repair, Carpentry, Home Cooking, Painting, and Gardening.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, React Router v7, TanStack Query, React Hook Form, Zod, Axios
- **Backend:** Node.js, Express.js, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit`, `multer`
- **Database:** PostgreSQL with Prisma ORM (`schema.prisma`, migrations & seed script)

---

## Project Structure

```
KaamConnect/
├── .env.example                 # Environment variable template
├── package.json                 # Root convenience scripts
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # 16 relational models (Users, Profiles, Jobs, Bookings, etc.)
│   │   └── seed.ts              # Demo Customer, Worker, Admin + Categories + Sample Jobs
│   └── src/
│       ├── config/              # env.ts, prisma.ts, upload.ts
│       ├── middleware/          # auth.ts (RBAC), validate.ts (Zod), rateLimit.ts, errorHandler.ts
│       ├── routes/              # auth, categories, upload, customer, worker, jobs, bookings,
│       │                        # messages, notifications, reviews, complaints, admin
│       ├── utils/               # jwt.ts, password.ts, location.ts, payment.ts, notify.ts
│       ├── app.ts
│       └── server.ts
└── frontend/
    └── src/
        ├── components/          # PublicLayout, DashboardLayout, ProtectedRoute, StatusBadge, etc.
        ├── context/             # AuthContext, ToastContext
        ├── lib/                 # api.ts, format.ts (INR ₹ formatting)
        ├── pages/
        │   ├── public/          # Home, About, Services, How It Works, Become a Worker, Contact, Login, Register, Legal
        │   ├── customer/        # Dashboard, Create Job, My Jobs, Job Details, Applications, Find Workers, Bookings, Profile
        │   ├── worker/          # Dashboard, Available Jobs, Job Details, Applications, Accepted Jobs, History, Earnings, Profile, Verification
        │   ├── shared/          # Messages, Notifications, Settings
        │   └── admin/           # Dashboard, Users, Verifications, Jobs, Categories, Reviews, Complaints, Reports, Settings
        └── types/
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (tested with v24)
- **PostgreSQL** 14+ running locally or remotely

### 2. Configure Environment Variables (Supabase)
Copy `.env.example` to `.env` at the project root (and/or `backend/.env`) and fill in your Supabase credentials:

```bash
cp .env.example .env
```

1. **Supabase PostgreSQL**: In your Supabase Dashboard → **Project Settings → Database → Connection string**, copy:
   - `DATABASE_URL` (Transaction pooler, port `6543` with `?pgbouncer=true`)
   - `DIRECT_URL` (Direct/Session connection, port `5432` for Prisma migrations)
2. **Supabase Storage (Optional)**: Create a public bucket named `kaamconnect-media` in **Storage**, then set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET`. (If left blank, uploads fall back to local `/uploads`.)

### 3. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 4. Database Migration & Seed Data
Ensure the `kaamconnect` PostgreSQL database exists, then run:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 5. Run the Application (Development)
Start the backend API (`http://localhost:5000`) and frontend (`http://localhost:5173`) in two terminals:

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

---

## Demo Accounts (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@kaamconnect.in` | `Demo@123` |
| **Worker** | `worker@kaamconnect.in` | `Demo@123` |
| **Admin** | `admin@kaamconnect.in` | `Demo@123` |

*(The Login page also provides one-click Demo Account buttons for quick testing.)*

---

## Key Security & Architecture Highlights

- **Privacy-First Job Discovery:** Browsing workers only see the customer's area, city, and PIN code. The full household address and customer mobile number are revealed only after the customer confirms the worker's booking.
- **Race-Condition Safe Job Acceptance:** Accepting a job uses an atomic Prisma `$transaction` with conditional `updateMany` (`selectedWorkerId: null`) so two workers can never claim the same job.
- **Role-Based Access Control (RBAC):** All customer, worker, and admin endpoints verify JWT tokens, account suspension status, and role permissions.
- **Extensible Integrations:**
  - `backend/src/utils/location.ts` implements PIN-code & locality matching, ready for future `GOOGLE_MAPS_API_KEY`.
  - `backend/src/utils/payment.ts` supports direct Cash / UPI / Bank Transfer agreements, ready for future `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`.
  - `backend/src/config/upload.ts` validates file types/sizes locally and is structured for optional `CLOUDINARY_*` credentials.
