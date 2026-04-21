'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

const CURRENCY_SYMBOL: Record<string, string> = {
  usd: '$', hkd: 'HK$', twd: 'NT$', cny: '¥', eur: '€',
}

function formatPrice(cents: number, currency = 'usd') {
  if (cents === 0) return '免費'
  return `${CURRENCY_SYMBOL[currency] ?? '$'}${(cents / 100).toFixed(2)}`
}

interface Project {
  id: string
  user_id: string
  title: string
  description: string
  demo_url: string | null
  screenshot_url: string | null
  source_url: string | null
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
  premium_content: string | null
  premium_url: string | null
  is_featured: boolean
  created_at: string
  profiles?: { username: string | null; avatar_color: string | null; bio: string | null } | null
}

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  profiles?: { username: string | null; avatar_color: string | null } | null
}

export default function ToolDetailClient({
  locale,
  project,
  comments: initialComments,
  currentUserId,
  hasPurchased,
  hasVoted: initialVoted,
}: {
  locale: string
  project: Project
  comments: Comment[]
  currentUserId: string | null
  hasPurchased: boolean
  hasVoted: boolean
}) {
  const router = useRouter()
  const supabase = createClient() as any
  const [comments, setComments] = useState(initialComments)
  const [newComment, setNewComment] = useState('')
  const [commentLoading, setCommentLoading] = useState(false)
  const [voted, setVoted] = useState(initialVoted)
  const [voteCount, setVoteCount] = useState(project.vote_count)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const isOwner = currentUserId === project.user_id
  const isPaid = project.price_cents > 0
  const hasAccess = !isPaid || hasPurchased || isOwner

  async function toggleVote() {
    if (!currentUserId) { toast.error('請先登入'); return }
    if (voted) {
      const { error } = await supabase.from('votes').delete().eq('user_id', currentUserId).eq('project_id', project.id)
      if (!error) { setVoted(false); setVoteCount(v => v - 1) }
    } else {
      const { error } = await supabase.from('votes').insert({ user_id: currentUserId, project_id: project.id })
      if (!error) { setVoted(true); setVoteCount(v => v + 1) }
    }
  }

  async function submitComment() {
    if (!currentUserId) { toast.error('請先登入'); return }
    if (!newComment.trim()) return
    setCommentLoading(true)
    const { data, error } = await supabase
      .from('comments')
      .insert({ user_id: currentUserId, project_id: project.id, content: newComment.trim() })
      .select('*, profiles(username, avatar_color)')
      .single()
    setCommentLoading(false)
    if (error) { toast.error('評論失敗：' + error.message); return }
    setComments([data, ...comments])
    setNewComment('')
    toast.success('已發佈評論')
  }

  async function handleCheckout() {
    if (!currentUserId) { toast.error('請先登入先可以購買'); router.push(`/${locale}/auth/login`); return }
    setCheckoutLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: project.id }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Checkout 失敗')
      if (json.url) window.location.href = json.url
    } catch (e: any) {
      toast.error(e.message || 'Checkout 失敗')
      setCheckoutLoading(false)
    }
  }

  const createdDate = new Date(project.created_at).toLocaleDateString('zh-HK', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ marginBottom: 24 }}>
        <Link href={`/${locale}/browse`} style={{ color: '#9ca3af', fontSize: 14, textDecoration: 'none' }}>
          ← 返回瀏覽
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
        {/* Main column */}
        <div>
          {project.screenshot_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.screenshot_url}
              alt={project.title}
              style={{ width: '100%', borderRadius: 16, marginBottom: 24, aspectRatio: '16/10', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              width: '100%', aspectRatio: '16/10', background: 'linear-gradient(135deg,#1e1b4b,#3730a3)',
              borderRadius: 16, marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96
            }}>🎨</div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.4)', fontSize: 12, color: '#c7d2fe' }}>
              {project.category}
            </span>
            <span style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.4)', fontSize: 12, color: '#ddd6fe' }}>
              {project.platform}
            </span>
            {project.is_featured && (
              <span style={{ padding: '4px 12px', borderRadius: 20, background: 'linear-gradient(90deg,#f59e0b,#f97316)', fontSize: 12, color: '#fff', fontWeight: 700 }}>⭐ FEATURED</span>
            )}
          </div>

          <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, color: '#f9fafb' }}>{project.title}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#9ca3af', fontSize: 14, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 16, background: project.profiles?.avatar_color ?? '#6366f1',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700
              }}>
                {(project.profiles?.username ?? '?').charAt(0).toUpperCase()}
              </div>
              <span>{project.profiles?.username ?? '匿名用戶'}</span>
            </div>
            <span>·</span>
            <span>{createdDate}</span>
            <span>·</span>
            <span>👁 {project.view_count ?? 0} views</span>
          </div>

          <div style={{ fontSize: 16, lineHeight: 1.7, color: '#d1d5db', whiteSpace: 'pre-wrap', marginBottom: 32 }}>
            {project.description}
          </div>

          {(project.tags?.length ?? 0) > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 32 }}>
              {project.tags!.map(tag => (
                <span key={tag} style={{ fontSize: 12, color: '#9ca3af', padding: '2px 10px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Premium Content (only shown to those with access) */}
          {isPaid && hasAccess && (project.premium_content || project.premium_url) && (
            <div style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(99,102,241,0.1))', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 12, padding: 24, marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 700, color: '#c4b5fd' }}>
                🔓 已解鎖內容
              </div>
              {project.premium_content && (
                <div style={{ whiteSpace: 'pre-wrap', color: '#e5e7eb', fontSize: 15, lineHeight: 1.6 }}>
                  {project.premium_content}
                </div>
              )}
              {project.premium_url && (
                <a href={project.premium_url} target="_blank" rel="noopener" className="cd-btn-primary" style={{ display: 'inline-block', marginTop: 12 }}>
                  🔗 前往專屬連結
                </a>
              )}
            </div>
          )}

          {/* Comments */}
          <div style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>
              💬 評論 ({comments.length})
            </h2>
            {currentUserId ? (
              <div style={{ marginBottom: 24 }}>
                <textarea
                  className="cd-textarea"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="寫下你嘅意見..."
                  rows={3}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button className="cd-btn-primary" onClick={submitComment} disabled={commentLoading || !newComment.trim()}>
                    {commentLoading ? '發佈中...' : '發佈評論'}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: 16, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, marginBottom: 24, color: '#9ca3af' }}>
                <Link href={`/${locale}/auth/login`} style={{ color: '#818cf8' }}>登入</Link> 先可以發佈評論
              </div>
            )}
            {comments.length === 0 ? (
              <div style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>還未有評論，成為第一個留言嘅人！</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {comments.map(c => (
                  <div key={c.id} style={{ padding: 16, border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: 14, background: c.profiles?.avatar_color ?? '#6366f1',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700
                      }}>
                        {(c.profiles?.username ?? '?').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ fontSize: 14, color: '#d1d5db', fontWeight: 600 }}>{c.profiles?.username ?? '匿名用戶'}</div>
                      <div style={{ fontSize: 12, color: '#6b7280', marginLeft: 'auto' }}>
                        {new Date(c.created_at).toLocaleDateString('zh-HK')}
                      </div>
                    </div>
                    <div style={{ fontSize: 14, color: '#d1d5db', whiteSpace: 'pre-wrap' }}>{c.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: purchase / vote card */}
        <div style={{ position: 'sticky', top: 20 }}>
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#f3f4f6', marginBottom: 4 }}>
              {formatPrice(project.price_cents, project.currency)}
            </div>
            {isPaid && (
              <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 16 }}>
                一次性購買 · 解鎖完整內容
              </div>
            )}

            {/* Primary CTA */}
            {isPaid && !hasAccess ? (
              <button
                className="cd-btn-primary"
                onClick={handleCheckout}
                disabled={checkoutLoading}
                style={{ width: '100%', marginBottom: 12 }}
              >
                {checkoutLoading ? '處理中...' : `💳 購買 ${formatPrice(project.price_cents, project.currency)}`}
              </button>
            ) : project.demo_url ? (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener"
                className="cd-btn-primary"
                style={{ display: 'block', width: '100%', textAlign: 'center', marginBottom: 12 }}
              >
                🚀 打開 Demo
              </a>
            ) : null}

            {project.source_url && hasAccess && (
              <a
                href={project.source_url}
                target="_blank"
                rel="noopener"
                className="cd-btn-ghost"
                style={{ display: 'block', width: '100%', textAlign: 'center', marginBottom: 12 }}
              >
                📂 原始碼
              </a>
            )}

            <button
              onClick={toggleVote}
              className="cd-btn-ghost"
              style={{ width: '100%', background: voted ? 'rgba(249,115,22,0.15)' : undefined, borderColor: voted ? 'rgba(249,115,22,0.4)' : undefined }}
            >
              {voted ? '🔥' : '👍'} {voteCount} Votes
            </button>

            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 13, color: '#9ca3af', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div>📊 <strong>{project.view_count ?? 0}</strong> views</div>
              <div>💰 <strong>{project.purchase_count ?? 0}</strong> 購買</div>
              <div>💬 <strong>{project.comment_count ?? 0}</strong> 評論</div>
            </div>

            {isOwner && (
              <Link
                href={`/${locale}/creator`}
                className="cd-btn-ghost"
                style={{ display: 'block', width: '100%', textAlign: 'center', marginTop: 12, fontSize: 13 }}
              >
                ✏️ 編輯作品
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
