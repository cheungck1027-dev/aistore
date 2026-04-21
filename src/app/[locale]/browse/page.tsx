import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import BrowseClient from './BrowseClient'

export const metadata: Metadata = {
  title: '瀏覽 AI 項目 · AIHub',
  description: '發現由 AI 打造嘅創意項目：網頁應用、小遊戲、AI 工具、聊天機器人。',
}

export const dynamic = 'force-dynamic'

interface BrowsePageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    q?: string
    category?: string
    platform?: string
    price?: 'free' | 'paid' | 'all'
    sort?: 'new' | 'hot' | 'top' | 'price_low' | 'price_high'
  }>
}

export default async function BrowsePage({ params, searchParams }: BrowsePageProps) {
  const { locale } = await params
  const sp = await searchParams
  const q = (sp.q || '').trim()
  const category = sp.category || 'all'
  const platform = sp.platform || 'all'
  const price = sp.price || 'all'
  const sort = sp.sort || 'new'

  const supabase = await createClient()

  let query = (supabase as any)
    .from('projects')
    .select(`
      id, title, description, demo_url, screenshot_url, category, platform,
      tags, vote_count, comment_count, view_count, purchase_count,
      slug, price_cents, currency, is_featured, created_at, user_id,
      profiles ( username, avatar_color )
    `)
    .eq('status', 'published')

  if (q) {
    query = query.or(
      'title.ilike.%' + q + '%,description.ilike.%' + q + '%,category.ilike.%' + q + '%,platform.ilike.%' + q + '%'
    )
  }
  if (category !== 'all') query = query.eq('category', category)
  if (platform !== 'all') query = query.eq('platform', platform)
  if (price === 'free') query = query.eq('price_cents', 0)
  else if (price === 'paid') query = query.gt('price_cents', 0)

  if (sort === 'hot') query = query.order('comment_count', { ascending: false }).order('vote_count', { ascending: false })
  else if (sort === 'top') query = query.order('vote_count', { ascending: false })
  else if (sort === 'price_low') query = query.gt('price_cents', 0).order('price_cents', { ascending: true })
  else if (sort === 'price_high') query = query.order('price_cents', { ascending: false })
  else query = query.order('created_at', { ascending: false })

  query = query.limit(60)

  const { data: projects, error } = await query

  if (error) console.error('[browse] query error:', error)

  return (
    <BrowseClient
      locale={locale}
      projects={(projects as any[]) || []}
      error={error ? error.message : null}
      initial={{ q, category, platform, price, sort }}
    />
  )
}
