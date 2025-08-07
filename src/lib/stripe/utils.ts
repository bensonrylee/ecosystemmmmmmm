import { stripe, PLATFORM_FEE_PERCENTAGE, TAX_RATE } from './config';
import type { 
  CreateConnectAccountData,
  CreatePaymentIntentData,
  TransferData,
  RefundData,
  ServicePricing
} from './types';

/**
 * Calculate pricing breakdown for a service
 */
export function calculatePricing(basePrice: number, currency: string = 'usd'): ServicePricing {
  const platformFee = Math.round(basePrice * (PLATFORM_FEE_PERCENTAGE / 100));
  const subtotal = basePrice + platformFee;
  const tax = Math.round(subtotal * (TAX_RATE / 100));
  const total = subtotal + tax;

  return {
    basePrice,
    platformFee,
    tax,
    total,
    currency
  };
}

/**
 * Create a Stripe Connect account for a provider
 */
export async function createConnectAccount(data: CreateConnectAccountData) {
  try {
    const account = await stripe.accounts.create({
      type: 'express',
      country: data.country || 'US',
      email: data.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: data.businessType || 'individual',
      metadata: {
        firstName: data.firstName,
        lastName: data.lastName,
      },
    });

    return account;
  } catch (error) {
    console.error('Error creating Connect account:', error);
    throw error;
  }
}

/**
 * Create an account link for Connect onboarding
 */
export async function createAccountLink(accountId: string, refreshUrl: string, returnUrl: string) {
  try {
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: 'account_onboarding',
    });

    return accountLink;
  } catch (error) {
    console.error('Error creating account link:', error);
    throw error;
  }
}

/**
 * Create a payment intent with escrow (using capture_method: manual)
 */
export async function createEscrowPaymentIntent(data: CreatePaymentIntentData) {
  const pricing = calculatePricing(data.amount, data.currency);
  
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: pricing.total,
      currency: data.currency || 'usd',
      capture_method: 'manual', // Hold funds, don't capture immediately (escrow)
      metadata: {
        customerId: data.customerId,
        providerId: data.providerId,
        serviceId: data.serviceId,
        serviceName: data.serviceName,
        baseAmount: String(data.amount),
        platformFee: String(pricing.platformFee),
        tax: String(pricing.tax),
        ...data.metadata,
      },
      // Connect settings for platform fee
      application_fee_amount: pricing.platformFee,
      transfer_data: {
        destination: data.providerId, // Provider's Connect account ID
      },
    });

    return paymentIntent;
  } catch (error) {
    console.error('Error creating escrow payment intent:', error);
    throw error;
  }
}

/**
 * Capture funds from escrow (release payment to provider)
 */
export async function captureEscrowPayment(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.capture(paymentIntentId);
    return paymentIntent;
  } catch (error) {
    console.error('Error capturing escrow payment:', error);
    throw error;
  }
}

/**
 * Cancel a payment intent (refund if already captured)
 */
export async function cancelPaymentIntent(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.cancel(paymentIntentId);
    return paymentIntent;
  } catch (error) {
    console.error('Error canceling payment intent:', error);
    throw error;
  }
}

/**
 * Create a refund for a payment
 */
export async function createRefund(data: RefundData) {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: data.paymentIntentId,
      amount: data.amount, // If not specified, refunds full amount
      reason: (data.reason as 'duplicate' | 'fraudulent' | 'requested_by_customer') || 'requested_by_customer',
      refund_application_fee: data.refundApplicationFee ?? true,
    });

    return refund;
  } catch (error) {
    console.error('Error creating refund:', error);
    throw error;
  }
}

/**
 * Create a transfer to a connected account (for manual payouts)
 */
export async function createTransfer(data: TransferData) {
  try {
    const transfer = await stripe.transfers.create({
      amount: data.amount,
      currency: 'usd',
      destination: data.destinationAccountId,
      transfer_group: data.transferGroup,
      metadata: data.metadata,
    });

    return transfer;
  } catch (error) {
    console.error('Error creating transfer:', error);
    throw error;
  }
}

/**
 * Get a Connect account's details
 */
export async function getConnectAccount(accountId: string) {
  try {
    const account = await stripe.accounts.retrieve(accountId);
    return account;
  } catch (error) {
    console.error('Error retrieving Connect account:', error);
    throw error;
  }
}

/**
 * Get account balance for a connected account
 */
export async function getAccountBalance(accountId: string) {
  try {
    const balance = await stripe.balance.retrieve({
      stripeAccount: accountId,
    });
    return balance;
  } catch (error) {
    console.error('Error retrieving account balance:', error);
    throw error;
  }
}

/**
 * Create a customer in Stripe
 */
export async function createCustomer(email: string, name: string, metadata?: Record<string, string>) {
  try {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata,
    });
    return customer;
  } catch (error) {
    console.error('Error creating customer:', error);
    throw error;
  }
}

/**
 * Create a checkout session for subscription services
 */
export async function createSubscriptionCheckout(
  priceId: string,
  customerId: string,
  successUrl: string,
  cancelUrl: string
) {
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return session;
  } catch (error) {
    console.error('Error creating subscription checkout:', error);
    throw error;
  }
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string,
  secret: string
) {
  try {
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    return event;
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    throw error;
  }
}

/**
 * Format amount for display (converts from cents)
 */
export function formatAmount(amount: number, currency: string = 'usd'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}

/**
 * Convert amount to cents for Stripe
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}