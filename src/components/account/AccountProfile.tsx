'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from '@/routing'

interface UserInfo { id: string; email: string }
interface ProfileInfo { id: string; username: string; bio: string; avatar_color: string }
interface Project {
  id: string; title: string; vote_count: number; comment_count: number
  created_at: string; demo_url: string; category: string; platform: string
}

const AVATAR_COLORS = ['#6366f1','#8b5cf6','#ec4899','#10b981','#f59e0b','#ef4444','#0ea5e9','#1e293b']

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const d = Math.floor(diff / 86400000)
  if (d === 0) return '今天'
  if (d === 1) return '昨天'
  return `${d} 天前`
}

export default function AccountProfile({ user, profile: initProfile, projects }: {
  user: UserInfo
  profile: ProfileInfo
  projects: Project[]
}) {
  const router = useRouter()
  const [profile, setProfile] = useState(initProfile)
  const [tab, setTab] = useState<'info' | 'works'>('info')
  const [showColors, setShowColors] = useState(false)
  const [saving, setSaving] = useState(false)

  const letter = profile.username?.[0]?.toUpperCase() ?? user.email[0]?.toUpperCase() ?? 'U'

  async function saveProfile() {
    setSaving(true)
    const supabase = createClient()
    const { error } = await (supabase as any)
      .from('profiles')
      .update({ username: profile.username, bio: profile.bio, avatar_color: profile.avatar_color })
      .eq('id', user.id)
    if (error) toast.error('儲存失敗：' + error.message)
    else toast.success('✅ 個人資料已儲存')
    setSaving(false)
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push({ pathname: '/' })
    router.refresh()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Profile card */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 mb-6">
        {/* Header gradient */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 pt-6 pb-14" />

        <div className="px-6 pb-6" style={{ marginTop: '-40px' }}>
          {/* Avatar */}
          <div className="flex items-end gap-3 mb-5">
            <div
              className="w-[72px] h-[72px] rounded-full flex items-center justify-center text-white text-2xl font-bold ring-4 ring-white shadow-lg"
              style={{ background: profile.avatar_color }}>
              {letter}
            </div>
            <button
              onClick={() => setShowColors(v => !v)}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium bg-transparent border-none cursor-pointer mb-1">
              更換顏色
            </button>
          </div>

          {/* Color picker */}
          {showColors && (
            <div className="flex gap-2 flex-wrap mb-4 p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 w-full mb-1">選擇頭像顏色</div>
              {AVATAR_COLORS.map(color => (
                <div
                  key={color}
                  onClick={() => { setProfile(p => ({ ...p, avatar_color: color })); setShowColors(false) }}
                  className={`w-8 h-8 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${
                    profile.avatar_color === color ? 'border-gray-700 scale-110' : 'border-transparent'
                  }`}
                  style={{ background: color }}
                />
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 border-b border-gray-100 mb-5">
            {(['info', 'works'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {t === 'info' ? '個人資料' : `🛠️ 我的作品 (${projects.length})`}
              </button>
            ))}
          </div>

          {tab === 'info' ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">暱稱</label>
                <input
                  value={profile.username}
                  onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
                  placeholder="你的名稱"
                  className="w-full border-[1.5px] border-gray-200 rounded-[.625rem] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">電子郵件</label>
                <input
                  value={user.email}
                  disabled
                  className="w-full border-[1.5px] border-gray-100 rounded-[.625rem] px-3.5 py-2.5 text-sm bg-gray-50 text-gray-400"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">個人簡介</label>
                <textarea
                  value={profile.bio}
                  onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                  placeholder="介紹一下自己..."
                  rows={3}
                  className="w-full border-[1.5px] border-gray-200 rounded-[.625rem] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition resize-none"
                />
              </div>
              <button
                onClick={saveProfile}
                disabled={saving}
                className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-[.625rem] text-sm hover:bg-indigo-700 transition disabled:opacity-60">
                {saving ? '儲存中...' : '儲存變更'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.length === 0 ? (
                <div className="py-12 text-center text-gray-400">
                  <div className="text-4xl mb-3">📦</div>
                  <p className="text-sm font-medium text-gray-500">尚未提交任何作品</p>
                </div>
              ) : projects.map(p => (
                <div key={p.id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">{p.title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <span>{p.category}</span>
                        <span>·</span>
                        <span>▲ {p.vote_count}</span>
                        <span>·</span>
                        <span>💬 {p.comment_count}</span>
                        <span>·</span>
                        <span>{timeAgo(p.created_at)}</span>
                      </div>
                    </div>
                    <a
                      href={p.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition flex-shrink-0">
                      Demo →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full border border-red-200 text-red-600 text-sm font-semibold py-2.5 rounded-xl hover:bg-red-50 transition">
        🚪 登出帳號
      </button>
    </div>
  )
}
