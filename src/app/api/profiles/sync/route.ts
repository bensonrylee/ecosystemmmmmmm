import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { syncUserProfile } from '@/lib/supabase/profiles'

export async function POST() {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const profile = await syncUserProfile(
      user.id,
      user.emailAddresses[0]?.emailAddress || '',
      user.fullName
    )

    return NextResponse.json({ profile })
  } catch (error) {
    console.error('Error syncing profile:', error)
    return NextResponse.json(
      { error: 'Failed to sync profile' },
      { status: 500 }
    )
  }
}