import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createEscrowPaymentIntent, calculatePricing } from '@/lib/stripe/utils';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      amount,
      currency = 'usd',
      providerId,
      serviceId,
      serviceName,
      bookingId,
      customerEmail,
    } = body;

    // Validate required fields
    if (!amount || !providerId || !serviceId || !serviceName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Calculate pricing breakdown
    const pricing = calculatePricing(amount, currency);

    // Create payment intent with escrow (manual capture)
    const paymentIntent = await createEscrowPaymentIntent({
      amount,
      currency,
      customerId: userId,
      providerId,
      serviceId,
      serviceName,
      metadata: {
        bookingId,
        customerEmail,
        escrow: 'true',
        captureMethod: 'manual',
      },
    });

    // TODO: Save payment intent details to your database
    // await saveBookingPayment({
    //   bookingId,
    //   paymentIntentId: paymentIntent.id,
    //   customerId: userId,
    //   providerId,
    //   amount: pricing.total,
    //   platformFee: pricing.platformFee,
    //   status: 'pending',
    // });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      pricing: {
        basePrice: amount,
        platformFee: pricing.platformFee,
        tax: pricing.tax,
        total: pricing.total,
        currency,
      },
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    );
  }
}