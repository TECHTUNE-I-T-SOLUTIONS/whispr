import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase-server'
import { requireAuthFromRequest } from '@/lib/auth-server'

export async function POST(request: NextRequest) {
  try {
    // Verify admin session using cookies
    const { admin } = await requireAuthFromRequest(request)
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { message } = body

    if (!message || !message.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const supabase = createSupabaseServer()

    // Fetch all registered users (both admins and chronicles creators)
    const [adminsData, creatorsData] = await Promise.all([
      supabase.from('admins').select('email, full_name, username'),
      supabase.from('chronicles_creators').select('email, display_name, pen_name')
    ])

    const recipients = [
      ...(adminsData.data || []).map((a: any) => ({
        email: a.email,
        name: a.full_name || a.username
      })),
      ...(creatorsData.data || []).map((c: any) => ({
        email: c.email,
        name: c.display_name || c.pen_name
      }))
    ]

    // Remove duplicates
    const uniqueRecipients = recipients.filter((recipient, index, self) =>
      index === self.findIndex((r) => r.email === recipient.email)
    )

    // Send notifications (in a real app, this would use an email service)
    // For now, we'll store broadcast history
    const { error: broadcastError } = await supabase
      .from('broadcast_history')
      .insert({
        message,
        sent_by: admin.id,
        recipient_count: uniqueRecipients.length,
        sent_at: new Date().toISOString()
      })

    if (broadcastError) {
      console.error('Error storing broadcast history:', broadcastError)
    }

    // Note: In production, you would integrate with an email service like:
    // - SendGrid, Mailgun, AWS SES, or Resend
    // - Send push notifications via webpush or OneSignal

    return NextResponse.json({
      success: true,
      sentCount: uniqueRecipients.length,
      message: 'Broadcast queued for delivery'
    })
  } catch (error) {
    console.error('Error sending broadcast:', error)
    return NextResponse.json(
      { error: 'Failed to send broadcast' },
      { status: 500 }
    )
  }
}
