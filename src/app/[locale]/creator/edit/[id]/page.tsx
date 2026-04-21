import { redirect, notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ProjectForm from '../../ProjectForm'

export const metadata: Metadata = { title: '編輯作品 · AIHub' }
export const dynamic = 'force-dynamic'

export default async function EditProjectPage({
  params: { locale, id },
}: {
  params: { locale: string; id: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await (supabase as any).auth.getUser()
  if (!user) redirect(`/${locale}/auth/login?next=/${locale}/creator/edit/${id}`)

  const { data: project } = await (supabase as any)
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (!project) notFound()
  if (project.user_id !== user.id) redirect(`/${locale}/creator`)

  return <ProjectForm locale={locale} userId={user.id} mode="edit" initial={project} />
}
