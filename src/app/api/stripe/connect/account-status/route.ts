import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getConnectAccount, getAccountBalance } from '@/lib/stripe/utils';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const accountId = searchParams.get('accountId');

    if (!accountId) {
      return NextResponse.json(
        { error: 'Account ID required' },
        { status: 400 }
      );
    }

    // Get account details
    const account = await getConnectAccount(accountId);
    const balance = await getAccountBalance(accountId);

    // Check verification status
    const verificationStatus = {
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled,
      detailsSubmitted: account.details_submitted,
      requiresAction: account.requirements?.currently_due?.length > 0,
      requirements: account.requirements,
    };

    // Format balance information
    const balanceInfo = {
      available: balance.available.map(b => ({
        amount: b.amount,
        currency: b.currency,
      })),
      pending: balance.pending.map(b => ({
        amount: b.amount,
        currency: b.currency,
      })),
    };

    return NextResponse.json({
      accountId: account.id,
      email: account.email,
      businessType: account.business_type,
      country: account.country,
      verification: verificationStatus,
      balance: balanceInfo,
      created: account.created,
    });
  } catch (error) {
    console.error('Error getting account status:', error);
    return NextResponse.json(
      { error: 'Failed to get account status' },
      { status: 500 }
    );
  }
}