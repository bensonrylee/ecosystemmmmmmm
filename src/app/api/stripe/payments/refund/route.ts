import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createRefund } from '@/lib/stripe/utils';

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
      paymentIntentId, 
      bookingId, 
      amount, 
      reason,
      refundApplicationFee = true 
    } = body;

    if (!paymentIntentId || !bookingId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // TODO: Verify the user has permission to refund this payment
    // const booking = await getBooking(bookingId);
    // if (booking.customerId !== userId && !isAdmin(userId)) {
    //   return NextResponse.json(
    //     { error: 'Unauthorized to refund this payment' },
    //     { status: 403 }
    //   );
    // }

    // Create the refund
    const refund = await createRefund({
      paymentIntentId,
      amount, // If not specified, refunds full amount
      reason: reason || 'Service canceled or not delivered',
      refundApplicationFee, // Also refund the platform fee
    });

    // TODO: Update booking status in database
    // await updateBooking(bookingId, {
    //   status: 'refunded',
    //   refundedAt: new Date(),
    //   refundAmount: refund.amount,
    // });

    // TODO: Send refund notifications
    // await sendRefundNotification(booking.customerId, booking.providerId, refund.amount);

    return NextResponse.json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount,
        status: refund.status,
        reason: refund.reason,
        created: refund.created,
      },
    });
  } catch (error) {
    console.error('Error creating refund:', error);
    return NextResponse.json(
      { error: 'Failed to process refund' },
      { status: 500 }
    );
  }
}