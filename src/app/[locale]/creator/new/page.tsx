import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ProjectForm from '../ProjectForm'

export const metadata: Metadata = { title: '發佈新作品 · AIHub' }
export const dynamic = 'force-dynamic'

export default async function NewProjectPage({ params: { locale } }: { params: { locale: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await (supabase as any).auth.getUser()
  if (!user) redirect(`/${locale}/auth/login?next=/${locale}/creator/new`)
  return <ProjectForm locale={locale} userId={user.id} mode="create" />
}
