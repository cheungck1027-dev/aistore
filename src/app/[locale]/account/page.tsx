import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'
import AccountProfile from '@/components/account/AccountProfile'

export const metadata: Metadata = { title: '我的帳號 | AIHub 社群' }

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const sb = supabase as any

  const { data: profile } = await sb
    .from('profiles')
    .select('id, username, bio, avatar_color')
    .eq('id', user.id)
    .single()

  const { data: projects } = await sb
    .from('projects')
    .select('id, title, vote_count, comment_count, created_at, demo_url, category, platform')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <AccountProfile
      user={{ id: user.id, email: user.email ?? '' }}
      profile={profile ?? { id: user.id, username: '', bio: '', avatar_color: '#6366f1' }}
      projects={projects ?? []}
    />
  )
}
