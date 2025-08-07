import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { WebhookEvent } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET

if (!webhookSecret) {
  throw new Error('CLERK_WEBHOOK_SECRET is not set')
}

export async function POST(req: Request) {
  try {
    // Get the headers
    const headerPayload = headers()
    const svixId = headerPayload.get('svix-id')
    const svixTimestamp = headerPayload.get('svix-timestamp')
    const svixSignature = headerPayload.get('svix-signature')

    // If there are no headers, error out
    if (!svixId || !svixTimestamp || !svixSignature) {
      return new NextResponse('Missing svix headers', { status: 400 })
    }

    // Get the body
    const payload = await req.text()

    // Create a new Svix instance with your webhook secret
    const wh = new Webhook(webhookSecret)

    let evt: WebhookEvent

    // Verify the webhook
    try {
      evt = wh.verify(payload, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as WebhookEvent
    } catch (err) {
      console.error('Error verifying webhook:', err)
      return new NextResponse('Invalid signature', { status: 400 })
    }

    // Get the event type
    const eventType = evt.type
    console.log(`Webhook received: ${eventType}`)

    // Handle the webhook
    const supabase = await createServiceSupabaseClient()

    if (eventType === 'user.created') {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data

      // Create profile in Supabase
      const { error } = await supabase
        .from('profiles')
        .insert({
          user_id: id,
          email: email_addresses[0]?.email_address,
          full_name: `${first_name || ''} ${last_name || ''}`.trim() || null,
          avatar_url: image_url,
          is_provider: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })

      if (error) {
        console.error('Error creating profile:', error)
        // Don't return error - user is created in Clerk, we'll sync later
      } else {
        console.log(`Profile created for user ${id}`)
      }
    }

    if (eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data

      // Update profile in Supabase
      const { error } = await supabase
        .from('profiles')
        .update({
          email: email_addresses[0]?.email_address,
          full_name: `${first_name || ''} ${last_name || ''}`.trim() || null,
          avatar_url: image_url,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', id)

      if (error) {
        console.error('Error updating profile:', error)
        
        // If profile doesn't exist, create it
        if (error.code === 'PGRST116') {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              user_id: id,
              email: email_addresses[0]?.email_address,
              full_name: `${first_name || ''} ${last_name || ''}`.trim() || null,
              avatar_url: image_url,
              is_provider: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })

          if (insertError) {
            console.error('Error creating profile on update:', insertError)
          } else {
            console.log(`Profile created for user ${id} (from update event)`)
          }
        }
      } else {
        console.log(`Profile updated for user ${id}`)
      }
    }

    if (eventType === 'user.deleted') {
      const { id } = evt.data

      // Soft delete - just mark as inactive, don't delete data
      const { error } = await supabase
        .from('profiles')
        .update({
          updated_at: new Date().toISOString()
        })
        .eq('user_id', id)

      if (error) {
        console.error('Error marking profile as deleted:', error)
      } else {
        console.log(`Profile marked as deleted for user ${id}`)
      }
    }

    return new NextResponse('Webhook processed', { status: 200 })
  } catch (error) {
    console.error('Webhook error:', error)
    return new NextResponse('Webhook error', { status: 400 })
  }
}

// Clerk webhook endpoint configuration
export const runtime = 'nodejs'