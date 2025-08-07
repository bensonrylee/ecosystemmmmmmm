import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { verifyWebhookSignature } from '@/lib/stripe/utils';
import { stripeConfig } from '@/lib/stripe/config';
import type { WebhookEventType } from '@/lib/stripe/types';
import { logWebhookEvent, startWebhookTimer, endWebhookTimer } from '@/lib/stripe/webhook-logger';
import Stripe from 'stripe';

// Disable body parsing, we need the raw body for webhook verification
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const startTime = startWebhookTimer();
  let eventId = 'unknown';
  let eventType = 'unknown';

  try {
    const body = await request.text();
    const signature = (await headers()).get('stripe-signature');

    if (!signature) {
      logWebhookEvent('no-signature', 'signature-missing', 'failed', undefined, 'Missing stripe-signature header');
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(
      body,
      signature,
      stripeConfig.webhookSecret
    );

    eventId = event.id;
    eventType = event.type;

    // Log received event
    logWebhookEvent(eventId, eventType, 'received', {
      livemode: (event as any).livemode,
      created: (event as any).created,
    });

    // Log processing start
    logWebhookEvent(eventId, eventType, 'processing');

    // Handle different event types
    switch (event.type as WebhookEventType) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object);
        break;

      case 'charge.succeeded':
        await handleChargeSucceeded(event.data.object);
        break;

      case 'charge.refunded':
        await handleChargeRefunded(event.data.object);
        break;

      case 'account.updated':
        await handleAccountUpdated(event.data.object);
        break;

      case 'transfer.created':
        await handleTransferCreated(event.data.object);
        break;

      case 'payout.paid':
        await handlePayoutPaid(event.data.object);
        break;

      case 'payout.failed':
        await handlePayoutFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
        logWebhookEvent(eventId, eventType, 'success', { unhandled: true });
    }

    // Log success and processing time
    logWebhookEvent(eventId, eventType, 'success');
    endWebhookTimer(eventId, startTime);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    logWebhookEvent(eventId, eventType, 'failed', undefined, (error as Error).message);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 400 }
    );
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent succeeded:', paymentIntent.id);
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { bookingId, customerId, providerId } = paymentIntent.metadata || {};
  
  // TODO: Update booking status in database
  // await updateBooking(bookingId, {
  //   paymentStatus: 'paid',
  //   paymentIntentId: paymentIntent.id,
  // });

  // If it's a manual capture (escrow), the funds are authorized but not captured yet
  if (paymentIntent.capture_method === 'manual') {
    console.log('Payment authorized, funds held in escrow');
    // TODO: Schedule automatic capture after service completion
    // await scheduleEscrowRelease(bookingId, paymentIntent.id);
  }

  // TODO: Send confirmation emails
  // await sendPaymentConfirmation(customerId, providerId, paymentIntent.amount);
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent failed:', paymentIntent.id);
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { bookingId, customerId } = paymentIntent.metadata || {};
  
  // TODO: Update booking status
  // await updateBooking(bookingId, {
  //   paymentStatus: 'failed',
  //   failureReason: paymentIntent.last_payment_error?.message,
  // });

  // TODO: Notify customer of failure
  // await sendPaymentFailedNotification(customerId, paymentIntent.last_payment_error);
}

async function handleChargeSucceeded(charge: Stripe.Charge) {
  console.log('Charge succeeded:', charge.id);
  
  // This fires when funds are actually captured (released from escrow)
  if (charge.captured) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { bookingId, providerId } = charge.metadata || {};
    
    // TODO: Mark payment as released from escrow
    // await updateBookingPayment(bookingId, {
    //   status: 'released',
    //   releasedAt: new Date(),
    // });

    // TODO: Notify provider of payment
    // await sendPaymentReleasedNotification(providerId, charge.amount);
  }
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  console.log('Charge refunded:', charge.id);
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { bookingId, customerId, providerId } = charge.metadata || {};
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const refundAmount = charge.amount_refunded;
  
  // TODO: Update booking with refund details
  // await updateBooking(bookingId, {
  //   paymentStatus: 'refunded',
  //   refundedAmount: refundAmount,
  //   refundedAt: new Date(),
  // });

  // TODO: Send refund notifications
  // await sendRefundNotification(customerId, providerId, refundAmount);
}

async function handleAccountUpdated(account: Stripe.Account) {
  console.log('Connect account updated:', account.id);
  
  // TODO: Update provider account status in database
  // await updateProviderAccount(account.id, {
  //   chargesEnabled: account.charges_enabled,
  //   payoutsEnabled: account.payouts_enabled,
  //   detailsSubmitted: account.details_submitted,
  // });

  // Check if account is fully verified
  if (account.charges_enabled && account.payouts_enabled) {
    console.log('Provider account fully verified');
    // TODO: Notify provider of successful verification
    // await sendAccountVerifiedNotification(account.id);
  }
}

async function handleTransferCreated(transfer: Stripe.Transfer) {
  console.log('Transfer created:', transfer.id);
  
  // TODO: Record transfer in database
  // await recordTransfer({
  //   transferId: transfer.id,
  //   amount: transfer.amount,
  //   destination: transfer.destination,
  //   metadata: transfer.metadata,
  // });
}

async function handlePayoutPaid(payout: Stripe.Payout) {
  console.log('Payout paid:', payout.id);
  
  // TODO: Update provider payout status
  // await updatePayoutStatus(payout.id, 'paid', payout.arrival_date);
}

async function handlePayoutFailed(payout: Stripe.Payout) {
  console.log('Payout failed:', payout.id);
  
  // TODO: Handle failed payout
  // await updatePayoutStatus(payout.id, 'failed', payout.failure_message);
  // await notifyProviderOfFailedPayout(payout.destination, payout.failure_message);
}