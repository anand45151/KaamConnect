export type UserRole = 'CUSTOMER' | 'WORKER' | 'ADMIN';

export type VerificationStatus = 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';

export type JobStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'APPLICATIONS_RECEIVED'
  | 'WORKER_SELECTED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

export type JobUrgency = 'NORMAL' | 'URGENT' | 'EMERGENCY';

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  baseRateMin: number;
  baseRateMax: number;
  isActive: boolean;
  _count?: { jobs: number; workerSkills: number };
}

export interface CustomerAddress {
  id: string;
  label: string;
  addressLine: string;
  landmark?: string | null;
  area: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface WorkerSkill {
  id: string;
  categoryId: string;
  skillName: string;
  qualification?: string | null;
  experienceYears: number;
  category: ServiceCategory;
}

export interface WorkerServiceArea {
  id: string;
  city: string;
  area: string;
  pincode: string;
  radiusKm: number;
}

export interface WorkerDocument {
  id: string;
  docType: 'AADHAAR' | 'PAN' | 'VOTER_ID' | 'DRIVING_LICENSE' | 'SKILL_CERTIFICATE';
  docNumberMasked: string;
  fileUrl: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNotes?: string | null;
  uploadedAt: string;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  defaultCity?: string | null;
  defaultPincode?: string | null;
  bio?: string | null;
  addresses: CustomerAddress[];
}

export interface WorkerProfile {
  id: string;
  userId: string;
  bio?: string | null;
  experienceYears: number;
  hourlyRate: number;
  dailyRate?: number | null;
  isAvailable: boolean;
  verificationStatus: VerificationStatus;
  verificationNotes?: string | null;
  averageRating: number;
  totalReviews: number;
  totalJobsCompleted: number;
  user?: {
    id: string;
    name: string;
    email?: string;
    mobile?: string;
    profilePicture?: string | null;
    createdAt?: string;
  };
  skills?: WorkerSkill[];
  serviceAreas?: WorkerServiceArea[];
  documents?: WorkerDocument[];
  reviewsReceived?: Review[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  profilePicture?: string | null;
  isActive?: boolean;
  isSuspended?: boolean;
  suspensionReason?: string | null;
  createdAt?: string;
  customerProfile?: CustomerProfile | null;
  workerProfile?: WorkerProfile | null;
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  proposedAmount: number;
  coverMessage: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  createdAt: string;
  worker?: WorkerProfile;
  job?: Partial<Job>;
}

export interface Payment {
  id: string;
  bookingId: string;
  estimatedBudgetMin: number;
  estimatedBudgetMax: number;
  finalAgreedAmount: number;
  paymentMethod: 'CASH' | 'UPI_DIRECT' | 'BANK_TRANSFER' | 'RAZORPAY';
  paymentStatus: 'PENDING' | 'AGREED' | 'PAID_DIRECTLY' | 'REFUNDED';
  paidAt?: string | null;
}

export interface Review {
  id: string;
  bookingId: string;
  rating: number;
  comment: string;
  imageUrls: string[];
  isHidden: boolean;
  createdAt: string;
  customer?: { user: { name: string; profilePicture?: string | null } };
  worker?: { user: { name: string } };
  booking?: { job: { title: string; category?: ServiceCategory } };
}

export interface Booking {
  id: string;
  jobId: string;
  customerId: string;
  workerId: string;
  agreedAmount: number;
  status: 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  startedAt?: string | null;
  completedAt?: string | null;
  customerConfirmedAt?: string | null;
  createdAt: string;
  job: Job;
  customer?: { user: { id: string; name: string; mobile?: string; profilePicture?: string | null } };
  worker?: { user: { id: string; name: string; mobile?: string; profilePicture?: string | null } };
  payment?: Payment | null;
  review?: Review | null;
}

export interface Job {
  id: string;
  customerId: string;
  categoryId: string;
  category: ServiceCategory;
  title: string;
  description: string;
  mediaUrls: string[];
  city: string;
  area: string;
  pincode: string;
  fullAddress?: string;
  preferredDate: string;
  preferredTime: string;
  budgetMin: number;
  budgetMax: number;
  urgency: JobUrgency;
  additionalInstructions?: string | null;
  status: JobStatus;
  selectedWorkerId?: string | null;
  createdAt: string;
  locationScore?: number;
  hasApplied?: boolean;
  myApplication?: { id: string; status: string; proposedAmount: number } | null;
  customer?: {
    id: string;
    user: { id?: string; name: string; mobile?: string; email?: string; profilePicture?: string | null };
  };
  applications?: JobApplication[];
  booking?: Booking | null;
  _count?: { applications: number };
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface MessageItem {
  id: string;
  bookingId: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    role: UserRole;
    profilePicture?: string | null;
  };
}

export interface ComplaintItem {
  id: string;
  bookingId?: string | null;
  subject: string;
  description: string;
  category: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  adminNotes?: string | null;
  resolution?: string | null;
  createdAt: string;
  reporter?: { id: string; name: string; email: string; role: UserRole };
  booking?: { job: { title: string } } | null;
}
