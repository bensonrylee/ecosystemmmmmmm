import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { becomeProvider, getProfile, updateStripeConnectId } from '@/lib/supabase/profiles'
import { stripe } from '@/lib/stripe/config'

export async function POST() {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if already a provider
    const profile = await getProfile(user.id)
    
    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    if (profile.is_provider && profile.stripe_connect_id) {
      return NextResponse.json(
        { message: 'Already a provider', profile },
        { status: 200 }
      )
    }

    // Create Stripe Connect account if not exists
    let stripeAccountId = profile.stripe_connect_id

    if (!stripeAccountId) {
      const account = await stripe.accounts.create({
        type: 'express',
        country: 'US', // You might want to make this dynamic
        email: profile.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_type: 'individual',
        metadata: {
          clerk_user_id: user.id,
          profile_id: profile.id
        }
      })

      stripeAccountId = account.id

      // Update profile with Stripe Connect ID
      await updateStripeConnectId(user.id, stripeAccountId)
    }

    // Update provider status
    const updatedProfile = await becomeProvider(user.id)

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: stripeAccountId,
      refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/provider/onboarding`,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/provider`,
      type: 'account_onboarding',
    })

    return NextResponse.json({
      profile: updatedProfile,
      onboardingUrl: accountLink.url
    })
  } catch (error) {
    console.error('Error becoming provider:', error)
    return NextResponse.json(
      { error: 'Failed to become provider' },
      { status: 500 }
    )
  }
}