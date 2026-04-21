'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

const CURRENCY_SYMBOL: Record<string, string> = { usd: '$', hkd: 'HK$', twd: 'NT$', cny: '¥', eur: '€' }

function formatPrice(cents: number, currency = 'usd') {
  if (cents === 0) return '免費'
  return `${CURRENCY_SYMBOL[currency] ?? '$'}${(cents / 100).toFixed(2)}`
}

interface Project {
  id: string
  title: string
  description: string
  screenshot_url: string | null
  category: string
  platform: string
  vote_count: number
  comment_count: number
  view_count: number
  purchase_count: number
  slug: string | null
  price_cents: number
  currency: string
  status: string
  is_featured: boolean
  created_at: string
}

interface Sale {
  id: string
  amount_cents: number
  creator_earnings_cents: number
  currency: string
  created_at: string
  project_id: string
  projects?: { title: string; slug: string | null } | null
}

interface Stats {
  project_count: number
  total_votes: number
  total_views: number
  total_sales: number
  total_earnings_cents: number
}

export default function CreatorDashboardClient({
  locale,
  user,
  projects,
  stats,
  recentSales,
}: {
  locale: string
  user: { id: string; email: string; username: string | null }
  projects: Project[]
  stats: Stats
  recentSales: Sale[]
}) {
  const router = useRouter()
  const supabase = createClient() as any

  async function deleteProject(id: string, title: string) {
    if (!confirm(`確定刪除「${title}」？此操作無法復原。`)) return
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) { toast.error('刪除失敗：' + error.message); return }
    toast.success('已刪除')
    router.refresh()
  }

  const StatCard = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
    <div className="glass" style={{ padding: 20, borderRadius: 12 }}>
      <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#f3f4f6' }}>{value}</div>
      {hint && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{hint}</div>}
    </div>
  )

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f9fafb' }}>👋 Hi, {user.username ?? user.email}</h1>
          <div style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>創作者後台 · 管理你嘅作品同收入</div>
        </div>
        <Link href={`/${locale}/creator/new`} className="cd-btn-primary" style={{ fontSize: 15 }}>
          ＋ 發佈新作品
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard label="💼 作品數" value={stats.project_count} />
        <StatCard label="🔥 總投票" value={stats.total_votes} />
        <StatCard label="👁 總瀏覽" value={stats.total_views} />
        <StatCard label="💰 總銷量" value={stats.total_sales} />
        <StatCard label="💵 收入" value={formatPrice(stats.total_earnings_cents, 'usd')} hint="扣除平台 10% 抽成後" />
      </div>

      {/* Projects list */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>我嘅作品 ({projects.length})</h2>
        {projects.length === 0 ? (
          <div className="glass" style={{ padding: 48, textAlign: 'center', borderRadius: 16 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚀</div>
            <div style={{ fontSize: 16, color: '#d1d5db', marginBottom: 16 }}>仲未有作品？發佈你嘅第一個！</div>
            <Link href={`/${locale}/creator/new`} className="cd-btn-primary">＋ 發佈新作品</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {projects.map(p => (
              <div key={p.id} className="glass" style={{ borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {p.screenshot_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.screenshot_url} alt={p.title} style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} />
                ) : (
                  <div style={{ aspectRatio: '16/10', background: 'linear-gradient(135deg,#1e1b4b,#3730a3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>🎨</div>
                )}
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#f3f4f6', lineHeight: 1.3 }}>{p.title}</div>
                    <span style={{ padding: '2px 8px', fontSize: 11, borderRadius: 10,
                      background: p.status === 'published' ? 'rgba(34,197,94,0.2)' : 'rgba(234,179,8,0.2)',
                      color: p.status === 'published' ? '#86efac' : '#fde68a',
                    }}>{p.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#9ca3af' }}>
                    <span>🔥 {p.vote_count}</span>
                    <span>👁 {p.view_count ?? 0}</span>
                    <span>💰 {p.purchase_count ?? 0}</span>
                    <span style={{ marginLeft: 'auto', color: p.price_cents > 0 ? '#c4b5fd' : '#86efac', fontWeight: 700 }}>
                      {formatPrice(p.price_cents, p.currency)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
                    <Link
                      href={`/${locale}/tool/${p.slug ?? p.id}`}
                      className="cd-btn-ghost"
                      style={{ flex: 1, textAlign: 'center', fontSize: 12, padding: '6px 8px' }}
                    >👁 查看</Link>
                    <Link
                      href={`/${locale}/creator/edit/${p.id}`}
                      className="cd-btn-ghost"
                      style={{ flex: 1, textAlign: 'center', fontSize: 12, padding: '6px 8px' }}
                    >✏️ 編輯</Link>
                    <button
                      className="cd-btn-ghost"
                      onClick={() => deleteProject(p.id, p.title)}
                      style={{ flex: 'none', fontSize: 12, padding: '6px 10px', color: '#f87171' }}
                    >🗑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent sales */}
      {recentSales.length > 0 && (
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>💰 近期銷售</h2>
          <div className="glass" style={{ borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.03)', textAlign: 'left', color: '#9ca3af', fontSize: 12 }}>
                  <th style={{ padding: 12 }}>作品</th>
                  <th style={{ padding: 12 }}>售價</th>
                  <th style={{ padding: 12 }}>你嘅收入</th>
                  <th style={{ padding: 12 }}>時間</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map(s => (
                  <tr key={s.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: 12, color: '#d1d5db' }}>{s.projects?.title ?? '-'}</td>
                    <td style={{ padding: 12, color: '#9ca3af' }}>{formatPrice(s.amount_cents, s.currency)}</td>
                    <td style={{ padding: 12, color: '#86efac', fontWeight: 600 }}>{formatPrice(s.creator_earnings_cents, s.currency)}</td>
                    <td style={{ padding: 12, color: '#6b7280' }}>{new Date(s.created_at).toLocaleDateString('zh-HK')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
