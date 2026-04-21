'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface Project {
  id: string
  title: string
  description: string
  demo_url: string
  screenshot_url?: string | null
  source_url?: string | null
  category: string
  platform: string
  tags: string[]
  vote_count: number
  comment_count: number
  created_at: string
  user_id: string
  profiles?: { username: string; avatar_color: string } | null
}

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  profiles?: { username: string; avatar_color: string } | null
}

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
  userId: string | null
  voted?: boolean
  onVoteChange?: (projectId: string, delta: number, nowVoted: boolean) => void
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return '剛才'
  if (m < 60) return `${m} 分鐘前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} 小時前`
  return `${Math.floor(h / 24)} 天前`
}

const platformColor: Record<string, string> = {
  'Bolt.new':         '#facc15',
  'Vercel v0':        '#e2e8f0',
  'Lovable':          '#c084fc',
  'Replit Agent':     '#60a5fa',
  'Claude':           '#fb923c',
  'ChatGPT':          '#34d399',
  'Google AI Studio': '#4285f4',
  'Cursor':           '#a78bfa',
  'Windsurf':         '#06b6d4',
  'GitHub Copilot':   '#f0f6ff',
}

export default function ProjectModal({ project, onClose, userId, voted: initVoted, onVoteChange }: ProjectModalProps) {
  const [comments,   setComments]   = useState<Comment[]>([])
  const [commLoad,   setCommLoad]   = useState(false)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [voted,      setVoted]      = useState(initVoted ?? false)
  const [voteCount,  setVoteCount]  = useState(project?.vote_count ?? 0)

  const supabase = createClient() as any

  const loadComments = useCallback(async () => {
    if (!project) return
    setCommLoad(true)
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username, avatar_color)')
      .eq('project_id', project.id)
      .order('created_at', { ascending: false })
    setComments((data as Comment[]) ?? [])
    setCommLoad(false)
  }, [project, supabase])

  useEffect(() => {
    if (project) {
      setVoted(initVoted ?? false)
      setVoteCount(project.vote_count)
      loadComments()
    }
  }, [project, initVoted, loadComments])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  async function handleVote() {
    if (!userId) { toast.error('請先登入才能投票'); return }
    if (!project) return
    const newVoted = !voted
    setVoted(newVoted)
    setVoteCount(c => c + (newVoted ? 1 : -1))
    onVoteChange?.(project.id, newVoted ? 1 : -1, newVoted)
    const sc = createClient() as any
    if (newVoted) {
      await sc.from('votes').insert({ user_id: userId, project_id: project.id })
    } else {
      await sc.from('votes').delete().eq('user_id', userId).eq('project_id', project.id)
    }
  }

  async function submitComment() {
    if (!userId)            { toast.error('請先登入才能留言'); return }
    if (!newComment.trim()) return
    if (!project)           return
    setSubmitting(true)
    const { error } = await supabase.from('comments').insert({
      user_id: userId, project_id: project.id, content: newComment.trim(),
    })
    if (error) { toast.error('留言失敗，請再試一次'); setSubmitting(false); return }
    setNewComment('')
    await loadComments()
    setSubmitting(false)
    toast.success('留言已發送！')
  }

  if (!project) return null

  const authorName   = project.profiles?.username ?? '匿名'
  const authorColor  = project.profiles?.avatar_color ?? '#6366f1'
  const authorLetter = authorName[0]?.toUpperCase() ?? 'U'
  const pColor       = platformColor[project.platform]
  const grad         = 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.08))'

  return (
    <div className="cd-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="cd-modal cd-modal-detail">

        {/* ── LEFT: Project Detail ── */}
        <div className="cd-detail-left">
          <button className="cd-modal-close" onClick={onClose} style={{ position: 'absolute', top: 14, right: 14 }}>✕</button>

          {/* Hero image */}
          <div className="cd-detail-hero">
            {project.screenshot_url ? (
              <img src={project.screenshot_url} alt={project.title} />
            ) : (
              <div style={{ position: 'absolute', inset: 0, background: grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>
                🚀
              </div>
            )}
          </div>

          {/* Meta badges */}
          <div className="cd-detail-meta">
            {pColor && (
              <span className="cd-badge-solid" style={{
                background: `${pColor}1a`,
                border: `1px solid ${pColor}40`,
                color: pColor,
              }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: pColor, display: 'inline-block' }} />
                {project.platform}
              </span>
            )}
            <span className="cd-badge-solid" style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#9ca3af',
            }}>
              {project.category}
            </span>
            {(project.tags ?? []).map(tag => (
              <span key={tag} className="cd-tag">{tag}</span>
            ))}
          </div>

          {/* Title */}
          <h2 className="cd-detail-title">{project.title}</h2>

          {/* Description */}
          <p className="cd-detail-desc">{project.description}</p>

          {/* Actions */}
          <div className="cd-detail-actions">
            <button
              className={`cd-btn-primary${voted ? '' : ''}`}
              onClick={handleVote}
              style={voted ? { background: 'rgba(99,102,241,0.25)', border: '1px solid rgba(99,102,241,0.5)', boxShadow: 'none', color: '#a5b4fc' } : {}}>
              ▲ {voted ? '已投票' : '投票'} · {voteCount}
            </button>
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="cd-btn-ghost">
              🔗 查看 Demo
            </a>
            {project.source_url && (
              <a
                href={project.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="cd-btn-ghost">
                💻 原始碼
              </a>
            )}
          </div>

          {/* Author card */}
          <div className="cd-detail-author-card">
            <div className="cd-avatar" style={{ background: authorColor, width: 44, height: 44, fontSize: 16 }}>
              {authorLetter}
            </div>
            <div style={{ flex: 1 }}>
              <div className="cd-detail-author-name">{authorName}</div>
              <div className="cd-detail-author-bio">AI 創作者 · {timeAgo(project.created_at)}發布</div>
            </div>
          </div>

          {/* Stats */}
          <div className="cd-detail-stats">
            <div>▲ {voteCount} 票</div>
            <div>💬 {comments.length} 則留言</div>
            <div>🕐 {timeAgo(project.created_at)}</div>
          </div>
        </div>

        {/* ── RIGHT: Comments ── */}
        <div className="cd-detail-right">
          <div className="cd-comments-header">
            <h3>留言</h3>
            <span className="cd-comments-count">{comments.length} 則</span>
          </div>

          {/* Comments list */}
          <div className="cd-comments-list">
            {commLoad ? (
              <div style={{ textAlign: 'center', color: '#6b7280', padding: 40 }}>載入中...</div>
            ) : comments.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#6b7280', padding: 40, fontSize: 14 }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>💬</div>
                還沒有留言，來第一個留言吧！
              </div>
            ) : (
              comments.map(c => {
                const cName   = c.profiles?.username ?? '匿名'
                const cColor  = c.profiles?.avatar_color ?? '#6366f1'
                const cLetter = cName[0]?.toUpperCase() ?? 'U'
                return (
                  <div key={c.id} className="cd-comment">
                    <div className="cd-avatar" style={{ background: cColor, width: 32, height: 32, fontSize: 12, flexShrink: 0 }}>
                      {cLetter}
                    </div>
                    <div className="cd-comment-body">
                      <div className="cd-comment-head">
                        <span className="cd-comment-name">{cName}</span>
                        <span className="cd-comment-time">{timeAgo(c.created_at)}</span>
                      </div>
                      <p className="cd-comment-text">{c.content}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Comment input */}
          <div className="cd-comment-input-wrap">
            <div className="cd-comment-input">
              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder={userId ? '留下你的評論...' : '請先登入才能留言'}
                disabled={!userId}
                onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submitComment() }}
              />
            </div>
            <div className="cd-comment-input-foot">
              <span>⌘+Enter 送出</span>
              <button
                className="cd-btn-primary"
                onClick={submitComment}
                disabled={submitting || !newComment.trim()}
                style={{
                  padding: '7px 16px', fontSize: 12,
                  opacity: (submitting || !newComment.trim()) ? 0.5 : 1,
                  cursor: (submitting || !newComment.trim()) ? 'not-allowed' : 'pointer',
                }}>
                {submitting ? '送出中...' : '送出'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
