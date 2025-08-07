import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

export const PLATFORM_FEE_PERCENTAGE = 7; // 7% platform fee
export const TAX_RATE = 13; // 13% HST

export const stripeConfig = {
  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  connectWebhookSecret: process.env.STRIPE_CONNECT_WEBHOOK_SECRET!,
};

// Stripe Connect account types
export const CONNECT_ACCOUNT_TYPE = 'express'; // Using Express accounts for simplified onboarding

// Payment method types we accept
export const ACCEPTED_PAYMENT_METHODS = [
  'card',
  'link', // Stripe Link for faster checkout
];

// Currency settings
export const DEFAULT_CURRENCY = 'usd';
export const SUPPORTED_CURRENCIES = ['usd', 'cad', 'eur', 'gbp'];

// Escrow settings
export const ESCROW_RELEASE_DELAY_DAYS = 2; // Release funds 2 days after service completion
export const ESCROW_AUTO_RELEASE_DAYS = 7; // Auto-release if no dispute after 7 days