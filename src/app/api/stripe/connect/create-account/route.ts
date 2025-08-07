import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createConnectAccount, createAccountLink } from '@/lib/stripe/utils';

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
    const { email, firstName, lastName, country, businessType } = body;

    // Create Stripe Connect account
    const account = await createConnectAccount({
      email,
      firstName,
      lastName,
      country,
      businessType,
    });

    // Create account link for onboarding
    const accountLink = await createAccountLink(
      account.id,
      `${process.env.NEXT_PUBLIC_APP_URL}/provider/onboarding?refresh=true`,
      `${process.env.NEXT_PUBLIC_APP_URL}/provider/onboarding/complete`
    );

    // TODO: Save account.id to your database associated with userId
    // This would typically be saved to your database
    // await saveProviderAccount(userId, account.id);

    return NextResponse.json({
      accountId: account.id,
      onboardingUrl: accountLink.url,
    });
  } catch (error) {
    console.error('Error in create-account:', error);
    return NextResponse.json(
      { error: 'Failed to create provider account' },
      { status: 500 }
    );
  }
}