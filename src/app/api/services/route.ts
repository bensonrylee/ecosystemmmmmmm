import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { 
  getServices, 
  createService, 
  searchServices,
  getTrendingServices,
  getServicesByCategory 
} from '@/lib/supabase/services'
import { createClient } from '@/lib/supabase/client'

// GET /api/services - List services with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get('category') || undefined
    const search = searchParams.get('search') || undefined
    const trending = searchParams.get('trending') === 'true'
    const providerId = searchParams.get('providerId') || undefined
    const locationType = searchParams.get('locationType') || undefined
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined

    let services

    if (search) {
      services = await searchServices(search)
    } else if (trending) {
      services = await getTrendingServices()
    } else if (category && category !== 'All Categories') {
      services = await getServicesByCategory(category)
    } else {
      services = await getServices({
        category,
        location_type: locationType,
        min_price: minPrice,
        max_price: maxPrice,
        provider_id: providerId
      })
    }

    return NextResponse.json({ services })
  } catch (error) {
    console.error('Error fetching services:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}

// POST /api/services - Create a new service
export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const supabase = createClient()
    
    // Get user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, is_provider, provider_status')
      .eq('user_id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found. Please complete your profile first.' },
        { status: 404 }
      )
    }

    // Check if user is a provider
    if (!profile.is_provider || profile.provider_status !== 'active') {
      return NextResponse.json(
        { error: 'You must be an active provider to create services.' },
        { status: 403 }
      )
    }

    // Create the service
    const service = await createService({
      ...body,
      provider_id: profile.id
    })

    return NextResponse.json({ service }, { status: 201 })
  } catch (error) {
    console.error('Error creating service:', error)
    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    )
  }
}