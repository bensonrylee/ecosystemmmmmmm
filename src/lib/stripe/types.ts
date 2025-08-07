export interface CreateConnectAccountData {
  email: string;
  firstName: string;
  lastName: string;
  country?: string;
  businessType?: 'individual' | 'company';
}

export interface CreatePaymentIntentData {
  amount: number;
  currency?: string;
  customerId: string;
  providerId: string;
  serviceId: string;
  serviceName: string;
  platformFeeAmount?: number;
  metadata?: Record<string, string>;
}

export interface EscrowPaymentData {
  paymentIntentId: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  amount: number;
  platformFee: number;
  releaseDate?: Date;
}

export interface TransferData {
  amount: number;
  destinationAccountId: string;
  transferGroup?: string;
  metadata?: Record<string, string>;
}

export interface RefundData {
  paymentIntentId: string;
  amount?: number;
  reason?: string;
  refundApplicationFee?: boolean;
}

export interface ProviderAccount {
  id: string;
  stripeAccountId: string;
  email: string;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  verificationStatus: 'pending' | 'verified' | 'requires_action';
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingPayment {
  id: string;
  bookingId: string;
  paymentIntentId: string;
  customerId: string;
  providerId: string;
  amount: number;
  platformFee: number;
  currency: string;
  status: 'pending' | 'processing' | 'held' | 'released' | 'refunded' | 'failed';
  escrowReleaseDate?: Date;
  releasedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentMethodData {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface StripeWebhookEvent {
  id: string;
  type: string;
  data: {
    object: Record<string, unknown>;
    previous_attributes?: Record<string, unknown>;
  };
  created: number;
}

export type WebhookEventType = 
  | 'payment_intent.succeeded'
  | 'payment_intent.payment_failed'
  | 'payment_intent.canceled'
  | 'charge.succeeded'
  | 'charge.failed'
  | 'charge.refunded'
  | 'account.updated'
  | 'account.application.authorized'
  | 'account.application.deauthorized'
  | 'transfer.created'
  | 'transfer.reversed'
  | 'payout.created'
  | 'payout.paid'
  | 'payout.failed';

export interface ServicePricing {
  basePrice: number;
  platformFee: number;
  tax: number;
  total: number;
  currency: string;
}

export interface ProviderEarnings {
  totalEarnings: number;
  pendingPayouts: number;
  availableBalance: number;
  upcomingPayouts: Array<{
    amount: number;
    arrivalDate: Date;
    status: string;
  }>;
  recentTransactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: Date;
    status: string;
  }>;
}