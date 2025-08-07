import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { captureEscrowPayment } from '@/lib/stripe/utils';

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
    const { paymentIntentId, bookingId } = body;

    if (!paymentIntentId || !bookingId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // TODO: Verify that the service was completed
    // const booking = await getBooking(bookingId);
    // if (booking.status !== 'completed') {
    //   return NextResponse.json(
    //     { error: 'Service must be completed before releasing payment' },
    //     { status: 400 }
    //   );
    // }

    // Capture the payment (release from escrow)
    const paymentIntent = await captureEscrowPayment(paymentIntentId);

    // TODO: Update booking payment status in database
    // await updateBookingPayment(bookingId, {
    //   status: 'released',
    //   releasedAt: new Date(),
    // });

    // TODO: Notify provider that payment has been released
    // await sendPaymentReleasedNotification(booking.providerId, amount);

    return NextResponse.json({
      success: true,
      paymentIntent: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        captured: paymentIntent.amount_capturable === 0,
      },
    });
  } catch (error) {
    console.error('Error capturing payment:', error);
    return NextResponse.json(
      { error: 'Failed to capture payment' },
      { status: 500 }
    );
  }
}