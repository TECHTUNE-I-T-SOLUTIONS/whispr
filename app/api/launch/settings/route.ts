import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase-server'
import { requireAuthFromRequest } from '@/lib/auth-server'

// GET - Fetch launch settings (public access)
export async function GET() {
  try {
    const supabase = createSupabaseServer()

    // Check if launch_settings table exists, if not return default
    const { data: settings, error } = await supabase
      .from('launch_settings')
      .select('*')
      .single()

    if (error) {
      // Table might not exist, return default settings
      return NextResponse.json({
        launchDate: null,
        isLaunched: false,
        broadcastMessage: null
      })
    }

    const isLaunched = settings?.launch_date
      ? new Date(settings.launch_date) <= new Date()
      : false

    return NextResponse.json({
      launchDate: settings?.launch_date || null,
      isLaunched,
      broadcastMessage: settings?.broadcast_message || null
    })
  } catch (error) {
    console.error('Error fetching launch settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch launch settings' },
      { status: 500 }
    )
  }
}

// POST - Update launch settings (admin only)
export async function POST(request: NextRequest) {
  try {
    // Verify admin session using cookies
    const { admin } = await requireAuthFromRequest(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const supabase = createSupabaseServer()

    const { launchDate, broadcastMessage } = body

    // Upsert launch settings
    const { data, error } = await supabase
      .from('launch_settings')
      .upsert({
        id: 1, // Single row for settings
        launch_date: launchDate || null,
        broadcast_message: broadcastMessage || null,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'id'
      })

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Error updating launch settings:', error)
    return NextResponse.json(
      { error: 'Failed to update launch settings' },
      { status: 500 }
    )
  }
}
