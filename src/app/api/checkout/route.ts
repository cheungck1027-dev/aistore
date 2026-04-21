import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { stripe, PLATFORM_COMMISSION } from '@/lib/stripe'

function svc() {
  return createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('請填入')) {
      return NextResponse.json({ error: 'Stripe 未設定（請在 .env.local 填 STRIPE_SECRET_KEY）' }, { status: 503 })
    }

    const body = await req.json().catch(() => ({}))
    const projectId: string | undefined = body.project_id
    if (!projectId) return NextResponse.json({ error: '缺少 project_id' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await (supabase as any).auth.getUser()
    if (!user) return NextResponse.json({ error: '請先登入' }, { status: 401 })

    const { data: project } = await (supabase as any)
      .from('projects')
      .select('id, title, price_cents, currency, user_id, slug')
      .eq('id', projectId)
      .maybeSingle()

    if (!project) return NextResponse.json({ error: '作品不存在' }, { status: 404 })
    if (project.price_cents <= 0) return NextResponse.json({ error: '此作品免費，無需購買' }, { status: 400 })
    if (project.user_id === user.id) return NextResponse.json({ error: '唔可以買自己嘅作品' }, { status: 400 })

    const { data: existing } = await (supabase as any)
      .from('purchases')
      .select('id')
      .eq('user_id', user.id)
      .eq('project_id', project.id)
      .eq('status', 'paid')
      .maybeSingle()
    if (existing) return NextResponse.json({ error: '你已經買咗' }, { status: 400 })

    const appUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin
    const slug = project.slug ?? project.id
    const locale = req.nextUrl.searchParams.get('locale') ?? 'zh-TW'

    const platformFee = Math.round(project.price_cents * PLATFORM_COMMISSION)
    const creatorEarnings = project.price_cents - platformFee

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email ?? undefined,
      line_items: [{
        price_data: {
          currency: project.currency || 'usd',
          product_data: {
            name: project.title,
            metadata: { project_id: project.id },
          },
          unit_amount: project.price_cents,
        },
        quantity: 1,
      }],
      metadata: {
        project_id: project.id,
        buyer_id: user.id,
        platform_fee_cents: platformFee.toString(),
        creator_earnings_cents: creatorEarnings.toString(),
      },
      success_url: `${appUrl}/${locale}/tool/${slug}?purchase=success`,
      cancel_url: `${appUrl}/${locale}/tool/${slug}?purchase=cancel`,
    })

    await (svc() as any).from('purchases').insert({
      user_id: user.id,
      project_id: project.id,
      amount_cents: project.price_cents,
      currency: project.currency || 'usd',
      platform_fee_cents: platformFee,
      creator_earnings_cents: creatorEarnings,
      stripe_session_id: session.id,
      buyer_email: user.email,
      status: 'pending',
    })

    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    console.error('[checkout] error:', err)
    return NextResponse.json({ error: err.message || 'Checkout 失敗' }, { status: 500 })
  }
}
