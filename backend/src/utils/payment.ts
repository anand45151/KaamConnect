import { env } from '../config/env';

/**
 * Payment architecture helper.
 * MVP supports direct customer-worker payment agreement (Cash, UPI Direct, Bank Transfer).
 * Keeps a clean interface ready for future Razorpay Orders/Verification integration.
 */
export function isRazorpayConfigured(): boolean {
  return Boolean(env.razorpay.keyId && env.razorpay.keySecret);
}

export interface CreatePaymentOrderInput {
  bookingId: string;
  amountInr: number;
}

export async function createFutureRazorpayOrder(_input: CreatePaymentOrderInput) {
  if (!isRazorpayConfigured()) {
    throw new Error(
      'Razorpay is not configured. Please use direct payment methods (Cash / UPI / Bank Transfer) or set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
    );
  }
  // Future Razorpay SDK integration goes here.
  return {
    provider: 'RAZORPAY',
    configured: true,
  };
}
