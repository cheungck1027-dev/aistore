import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import CreatorDashboardClient from './CreatorDashboardClient'

export const metadata: Metadata = { title: '創作者後台 · AIHub' }
export const dynamic = 'force-dynamic'

export default async function CreatorPage({ params: { locale } }: { params: { locale: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await (supabase as any).auth.getUser()
  if (!user) redirect(`/${locale}/auth/login?next=/${locale}/creator`)

  const [{ data: projects }, { data: stats }, { data: profile }] = await Promise.all([
    (supabase as any)
      .from('projects')
      .select('id, title, description, screenshot_url, category, platform, vote_count, comment_count, view_count, purchase_count, slug, price_cents, currency, status, is_featured, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    (supabase as any).from('creator_stats').select('*').eq('user_id', user.id).maybeSingle(),
    (supabase as any).from('profiles').select('*').eq('id', user.id).maybeSingle(),
  ])

  const projectIds = (projects ?? []).map((p: any) => p.id)
  let recentSales: any[] = []
  if (projectIds.length > 0) {
    const { data } = await (supabase as any)
      .from('purchases')
      .select('id, amount_cents, creator_earnings_cents, currency, status, created_at, project_id, projects(title, slug)')
      .in('project_id', projectIds)
      .eq('status', 'paid')
      .order('created_at', { ascending: false })
      .limit(20)
    recentSales = data ?? []
  }

  return (
    <CreatorDashboardClient
      locale={locale}
      user={{ id: user.id, email: user.email ?? '', username: profile?.username ?? null }}
      projects={projects ?? []}
      stats={stats ?? { project_count: 0, total_votes: 0, total_views: 0, total_sales: 0, total_earnings_cents: 0 }}
      recentSales={recentSales}
    />
  )
}
