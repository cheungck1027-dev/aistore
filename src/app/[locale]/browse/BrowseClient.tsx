'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useState, useTransition } from 'react'

interface Project {
  id: string
  title: string
  description: string
  demo_url: string | null
  screenshot_url: string | null
  category: string
  platform: string
  tags: string[] | null
  vote_count: number
  comment_count: number
  view_count: number
  purchase_count: number
  slug: string | null
  price_cents: number
  currency: string
  is_featured: boolean
  created_at: string
  user_id: string
  profiles?: { username: string | null; avatar_color: string | null } | null
}

const CATEGORIES = ['all', '網頁應用', '小遊戲', 'AI 工具', '視覺設計', '聊天機器人', '其他']
const PLATFORMS  = ['all', 'Bolt.new', 'Vercel v0', 'Lovable', 'Replit Agent', 'Claude', 'ChatGPT', 'Google AI Studio', 'Cursor', 'Windsurf', 'GitHub Copilot', '其他']
const PRICE_FILTERS = [
  { key: 'all',  label: '全部' },
  { key: 'free', label: '🎁 免費' },
  { key: 'paid', label: '💎 付費' },
] as const
const SORTS = [
  { key: 'new',        label: '✨ 最新' },
  { key: 'hot',        label: '🔥 熱門' },
  { key: 'top',        label: '🏆 暢銷' },
  { key: 'price_low',  label: '💵 價格低至高' },
  { key: 'price_high', label: '💰 價格高至低' },
] as const

const CURRENCY_SYMBOL: Record<string, string> = {
  usd: '$', hkd: 'HK$', twd: 'NT$', cny: '¥', eur: '€',
}

function formatPrice(cents: number, currency: string = 'usd') {
  if (cents === 0) return '免費'
  return `${CURRENCY_SYMBOL[currency] ?? '$'}${(cents / 100).toFixed(2)}`
}

interface Props {
  locale: string
  projects: Project[]
  error: string | null
  initial: { q: string; category: string; platform: string; price: string; sort: string }
}

export default function BrowseClient({ locale, projects, error, initial }: Props) {
  const router = useRouter()
  const search = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [q, setQ] = useState(initial.q)

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(search.toString())
    if (value && value !== 'all') params.set(key, value)
    else params.delete(key)
    startTransition(() => router.push(`/${locale}/browse?${params.toString()}`))
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setParam('q', q.trim())
  }

  return (
    <div className="cd-main-layout" style={{ paddingTop: 24 }}>
      <aside className="cd-sidebar">
        <div className="cd-sidebar-section glass">
          <form onSubmit={onSearchSubmit} style={{ marginBottom: 16 }}>
            <input
              className="cd-input"
              placeholder="🔍 搜尋作品..."
              value={q}
              onChange={e => setQ(e.target.value)}
              style={{ width: '100%' }}
            />
          </form>

          <div className="cd-sidebar-label"><span>💸 價格</span></div>
          <div className="cd-platform-list">
            {PRICE_FILTERS.map(p => (
              <button
                key={p.key}
                className={`cd-platform-pill${initial.price === p.key ? ' active' : ''}`}
                onClick={() => setParam('price', p.key)}
              >
                <div className="cd-platform-pill-left"><span>{p.label}</span></div>
              </button>
            ))}
          </div>

          <div className="cd-sidebar-divider" />

          <div className="cd-sidebar-label"><span>分類 Categories</span></div>
          <div className="cd-category-list">
            {CATEGORIES.map(c => (
              <button
                key={c}
                className={`cd-category-pill${initial.category === c ? ' active' : ''}`}
                onClick={() => setParam('category', c)}
              >
                <span>{c === 'all' ? '全部' : c}</span>
              </button>
            ))}
          </div>

          <div className="cd-sidebar-divider" />

          <div className="cd-sidebar-label"><span>平台 Platforms</span></div>
          <div className="cd-platform-list">
            {PLATFORMS.map(p => (
              <button
                key={p}
                className={`cd-platform-pill${initial.platform === p ? ' active' : ''}`}
                onClick={() => setParam('platform', p)}
              >
                <div className="cd-platform-pill-left"><span>{p === 'all' ? '全部平台' : p}</span></div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div>
        <div className="cd-content-header">
          <div className="cd-content-tabs">
            {SORTS.map(s => (
              <button
                key={s.key}
                className={`cd-content-tab${initial.sort === s.key ? ' active' : ''}`}
                onClick={() => setParam('sort', s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            {isPending ? '載入中...' : `${projects.length} 個作品`}
          </div>
        </div>

        {error ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#f87171' }}>
            ⚠️ {error}
          </div>
        ) : projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: '#6b7280' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#9ca3af', marginBottom: 8 }}>沒有找到作品</div>
            <div style={{ fontSize: 14 }}>試試不同嘅篩選條件，或者成為第一個分享作品嘅人！</div>
          </div>
        ) : (
          <div className="cd-grid">
            {projects.map(p => (
              <Link
                key={p.id}
                href={`/${locale}/tool/${p.slug ?? p.id}`}
                className="cd-card"
                style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}
              >
                {p.is_featured && (
                  <div style={{
                    position: 'absolute', top: 8, left: 8, background: 'linear-gradient(90deg,#f59e0b,#f97316)',
                    color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, zIndex: 2,
                  }}>⭐ FEATURED</div>
                )}
                <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 2,
                  background: p.price_cents === 0 ? 'rgba(34,197,94,0.9)' : 'rgba(139,92,246,0.95)',
                  color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700
                }}>
                  {formatPrice(p.price_cents, p.currency)}
                </div>
                {p.screenshot_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.screenshot_url} alt={p.title} style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} />
                ) : (
                  <div style={{ aspectRatio: '16/10', background: 'linear-gradient(135deg,#1e1b4b,#3730a3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>
                    🎨
                  </div>
                )}
                <div className="cd-card-body" style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#f3f4f6', lineHeight: 1.3 }}>{p.title}</div>
                  <div style={{ fontSize: 13, color: '#9ca3af', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.description}
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#6b7280', marginTop: 'auto' }}>
                    <span>🔥 {p.vote_count}</span>
                    <span>💬 {p.comment_count}</span>
                    {p.purchase_count > 0 && <span>💰 {p.purchase_count} sales</span>}
                    <span style={{ marginLeft: 'auto' }}>{p.platform}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
