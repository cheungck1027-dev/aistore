'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface Project {
  id: string
  title: string
  description: string
  demo_url: string
  screenshot_url?: string | null
  category: string
  platform: string
  tags: string[]
  vote_count: number
  comment_count: number
  created_at: string
  user_id: string
  profiles?: { username: string; avatar_color: string } | null
}

interface ProjectCardProps {
  project: Project
  userId: string | null
  initialVoted: boolean
  onClick: () => void
  onVoteChange: (projectId: string, delta: number, nowVoted: boolean) => void
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return '剛才'
  if (m < 60) return `${m}分鐘前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}小時前`
  return `${Math.floor(h / 24)}天前`
}

const platformColor: Record<string, string> = {
  'Bolt.new':          '#facc15',
  'Vercel v0':         '#e2e8f0',
  'Lovable':           '#c084fc',
  'Replit Agent':      '#60a5fa',
  'Claude':            '#fb923c',
  'ChatGPT':           '#34d399',
  'Google AI Studio':  '#4285f4',
  'Cursor':            '#a78bfa',
  'Windsurf':          '#06b6d4',
  'GitHub Copilot':    '#f0f6ff',
}

const platformGrad: Record<string, string> = {
  'Bolt.new':          'linear-gradient(135deg, rgba(234,179,8,0.15), rgba(99,102,241,0.10))',
  'Vercel v0':         'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(99,102,241,0.08))',
  'Lovable':           'linear-gradient(135deg, rgba(192,132,252,0.18), rgba(99,102,241,0.10))',
  'Replit Agent':      'linear-gradient(135deg, rgba(96,165,250,0.15), rgba(99,102,241,0.10))',
  'Claude':            'linear-gradient(135deg, rgba(251,146,60,0.15), rgba(168,85,247,0.10))',
  'ChatGPT':           'linear-gradient(135deg, rgba(52,211,153,0.15), rgba(99,102,241,0.10))',
  'Google AI Studio':  'linear-gradient(135deg, rgba(66,133,244,0.15), rgba(99,102,241,0.10))',
  'Cursor':            'linear-gradient(135deg, rgba(167,139,250,0.18), rgba(99,102,241,0.10))',
  'Windsurf':          'linear-gradient(135deg, rgba(6,182,212,0.15), rgba(99,102,241,0.10))',
  'GitHub Copilot':    'linear-gradient(135deg, rgba(240,246,255,0.08), rgba(99,102,241,0.08))',
}

export default function ProjectCard({ project, userId, initialVoted, onClick, onVoteChange }: ProjectCardProps) {
  const [voted,     setVoted]     = useState(initialVoted)
  const [voteCount, setVoteCount] = useState(project.vote_count)

  async function handleVote(e: React.MouseEvent) {
    e.stopPropagation()
    if (!userId) { toast.error('請先登入才能投票'); return }
    const newVoted = !voted
    const delta    = newVoted ? 1 : -1
    setVoted(newVoted)
    setVoteCount(c => c + delta)
    onVoteChange(project.id, delta, newVoted)
    const supabase = createClient() as any
    if (newVoted) {
      await supabase.from('votes').insert({ user_id: userId, project_id: project.id })
    } else {
      await supabase.from('votes').delete().eq('user_id', userId).eq('project_id', project.id)
    }
  }

  const authorName   = project.profiles?.username ?? '匿名'
  const authorColor  = project.profiles?.avatar_color ?? '#6366f1'
  const authorLetter = authorName[0]?.toUpperCase() ?? 'U'
  const pColor       = platformColor[project.platform]
  const grad         = platformGrad[project.platform] ?? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.08))'

  return (
    <div className="cd-card" onClick={onClick}>
      {/* Thumbnail */}
      <div className="cd-card-thumb">
        {project.screenshot_url ? (
          <img src={project.screenshot_url} alt={project.title} />
        ) : (
          <div style={{ position: 'absolute', inset: 0, background: grad, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <div style={{ fontSize: 36, filter: 'drop-shadow(0 0 12px rgba(99,102,241,0.4))' }}>🚀</div>
            {pColor && (
              <div style={{ fontSize: 10, fontWeight: 600, color: pColor, opacity: 0.6, letterSpacing: '0.05em' }}>
                {project.platform}
              </div>
            )}
          </div>
        )}

        {/* Platform Badge */}
        <div className="cd-card-platform-badge">
          {pColor && <span style={{ width: 7, height: 7, borderRadius: 2, background: pColor, flexShrink: 0, display: 'inline-block' }} />}
          <span style={{ color: pColor ?? '#e5e7eb' }}>{project.platform || '其他'}</span>
        </div>

        {/* Upvote */}
        <button className={`cd-card-upvote${voted ? ' voted' : ''}`} onClick={handleVote}>
          <span className="cd-card-upvote-arrow">▲</span>
          <span className="cd-card-upvote-count">{voteCount}</span>
        </button>
      </div>

      {/* Body */}
      <div className="cd-card-body">
        <div className="cd-card-title">{project.title}</div>
        <div className="cd-card-desc">{project.description}</div>
        <div className="cd-card-tags">
          <span className="cd-tag">{project.category}</span>
          {project.tags?.slice(0, 2).map(tag => (
            <span key={tag} className="cd-tag">{tag}</span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="cd-card-footer">
        <div className="cd-card-author">
          <div className="cd-card-author-avatar" style={{ background: authorColor }}>
            {authorLetter}
          </div>
          <span className="cd-card-author-name">{authorName}</span>
          <span className="cd-card-author-dot">·</span>
          <span className="cd-card-author-time">{timeAgo(project.created_at)}</span>
        </div>
        <div className="cd-card-comments">
          <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>{project.comment_count}</span>
        </div>
      </div>
    </div>
  )
}
