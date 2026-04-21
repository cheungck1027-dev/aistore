import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ToolDetailClient from './ToolDetailClient'

export const dynamic = 'force-dynamic'

async function fetchProject(slug: string) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('projects')
    .select('*, profiles(username, avatar_color, bio)')
    .or(`slug.eq.${slug},id.eq.${slug}`)
    .eq('status', 'published')
    .limit(1)
    .maybeSingle()
  return data
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const project = await fetchProject(params.slug)
  if (!project) return { title: '找不到作品 · AIHub' }
  return {
    title: `${project.title} · AIHub`,
    description: project.description?.slice(0, 160) ?? '',
    openGraph: {
      title: project.title,
      description: project.description ?? '',
      images: project.screenshot_url ? [project.screenshot_url] : [],
    },
  }
}

export default async function ToolPage({
  params,
}: {
  params: { locale: string; slug: string }
}) {
  const project = await fetchProject(params.slug)
  if (!project) notFound()

  const supabase = await createClient()

  const { data: comments } = await (supabase as any)
    .from('comments')
    .select('*, profiles(username, avatar_color)')
    .eq('project_id', project.id)
    .order('created_at', { ascending: false })
    .limit(50)

  const { data: { user } } = await (supabase as any).auth.getUser()
  let hasPurchased = false
  let hasVoted = false
  if (user) {
    const [{ data: purchase }, { data: vote }] = await Promise.all([
      (supabase as any).from('purchases').select('id').eq('user_id', user.id).eq('project_id', project.id).eq('status', 'paid').maybeSingle(),
      (supabase as any).from('votes').select('id').eq('user_id', user.id).eq('project_id', project.id).maybeSingle(),
    ])
    hasPurchased = !!purchase
    hasVoted = !!vote
  }

  return (
    <ToolDetailClient
      locale={params.locale}
      project={project}
      comments={comments ?? []}
      currentUserId={user?.id ?? null}
      hasPurchased={hasPurchased}
      hasVoted={hasVoted}
    />
  )
}
