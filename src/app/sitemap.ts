import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { routing } from '@/routing'

const STATIC_PATHS = [
  '',
  '/browse',
  '/about',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
] as const

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://aihub.community'

async function fetchPublishedProjects(): Promise<
  Array<{ slug: string | null; id: string; updated_at: string | null }>
> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return []

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data, error } = await supabase
      .from('projects')
      .select('id, slug, updated_at')
      .in('status', ['published', 'active'])
      .limit(5000)

    if (error || !data) return []
    return data as Array<{ slug: string | null; id: string; updated_at: string | null }>
  } catch {
    // Supabase unreachable during build — fall back gracefully
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  // Static routes × 3 locales
  for (const locale of routing.locales) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === '' ? 'daily' : 'weekly',
        priority: path === '' ? 1.0 : 0.7,
      })
    }
  }

  // Dynamic project pages
  const projects = await fetchPublishedProjects()
  for (const project of projects) {
    const handle = project.slug || project.id
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}/tool/${handle}`,
        lastModified: project.updated_at ? new Date(project.updated_at) : now,
        changeFrequency: 'weekly',
        priority: 0.6,
      })
    }
  }

  return entries
}
