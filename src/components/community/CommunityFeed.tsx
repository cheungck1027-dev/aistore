'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import SubmitModal from './SubmitModal'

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

type Sort = 'new' | 'hot' | 'week' | 'top'

const CATEGORIES = [
  { key: 'all',    label: (t: (k: string) => string) => t('cat_all')     },
  { key: '網頁應用', label: (t: (k: string) => string) => t('cat_webapp')  },
  { key: '小遊戲',  label: (t: (k: string) => string) => t('cat_game')    },
  { key: 'AI 工具', label: (t: (k: string) => string) => t('cat_aitool')  },
  { key: '視覺設計', label: (t: (k: string) => string) => t('cat_design')  },
  { key: '聊天機器人',label: (t: (k: string) => string) => t('cat_chatbot') },
  { key: '其他',    label: (t: (k: string) => string) => t('cat_other')   },
]

const PLATFORMS = [
  { key: 'all',            label: '全部平台',        color: '#6366f1' },
  { key: 'Bolt.new',       label: 'Bolt.new',       color: '#facc15' },
  { key: 'Vercel v0',      label: 'Vercel v0',      color: '#e2e8f0' },
  { key: 'Lovable',        label: 'Lovable',        color: '#c084fc' },
  { key: 'Replit Agent',   label: 'Replit Agent',   color: '#60a5fa' },
  { key: 'Claude',         label: 'Claude',         color: '#fb923c' },
  { key: 'ChatGPT',        label: 'ChatGPT',        color: '#34d399' },
  { key: 'Google AI Studio', label: 'Google AI Studio', color: '#4285f4' },
  { key: 'Cursor',         label: 'Cursor',         color: '#a78bfa' },
  { key: 'Windsurf',       label: 'Windsurf',       color: '#06b6d4' },
  { key: 'GitHub Copilot', label: 'GitHub Copilot', color: '#f0f6ff' },
  { key: '其他',            label: '其他',            color: '#9ca3af' },
]

export default function CommunityFeed() {
  const t = useTranslations('home')
  const supabase = useMemo(() => createClient(), [])

  const [user,     setUser]     = useState<User | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set())
  const [loading,  setLoading]  = useState(true)

  const [sort,        setSort]        = useState<Sort>('new')
  const [catFilter,   setCatFilter]   = useState('all')
  const [pltFilter,   setPltFilter]   = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [submitOpen,      setSubmitOpen]       = useState(false)

  // Auth
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null))
    return () => subscription.unsubscribe()
  }, [supabase])

  // Load projects
  const loadProjects = useCallback(async () => {
    setLoading(true)
    let query = (supabase as any)
      .from('projects')
      .select('*, profiles(username, avatar_color)')
      .eq('status', 'active')

    const now = new Date()
    if (sort === 'new') {
      query = query.order('created_at', { ascending: false })
    } else if (sort === 'hot') {
      const start = new Date(now.getTime() - 24 * 3600000).toISOString()
      query = query.gte('created_at', start).order('vote_count', { ascending: false })
    } else if (sort === 'week') {
      const start = new Date(now.getTime() - 7 * 24 * 3600000).toISOString()
      query = query.gte('created_at', start).order('vote_count', { ascending: false })
    } else {
      query = query.order('vote_count', { ascending: false })
    }

    const { data } = await query.limit(50)
    setProjects((data as Project[]) ?? [])
    setLoading(false)

    const { data: { user } } = await supabase.auth.getUser()
    if (user && data && data.length > 0) {
      const ids = (data as Project[]).map(p => p.id)
      const { data: votes } = await (supabase as any)
        .from('votes').select('project_id')
        .eq('user_id', user.id).in('project_id', ids)
      setVotedIds(new Set((votes ?? []).map((v: { project_id: string }) => v.project_id)))
    } else {
      setVotedIds(new Set())
    }
  }, [supabase, sort])

  useEffect(() => { loadProjects() }, [loadProjects])

  // Event listeners
  useEffect(() => {
    const searchHandler = (e: Event) => setSearchQuery((e as CustomEvent).detail ?? '')
    const submitHandler = () => setSubmitOpen(true)
    window.addEventListener('aihub:search', searchHandler)
    window.addEventListener('aihub:opensubmit', submitHandler)
    return () => {
      window.removeEventListener('aihub:search', searchHandler)
      window.removeEventListener('aihub:opensubmit', submitHandler)
    }
  }, [])

  function handleVoteChange(projectId: string, delta: number, nowVoted: boolean) {
    setProjects(ps => ps.map(p =>
      p.id === projectId ? { ...p, vote_count: p.vote_count + delta } : p
    ))
    setVotedIds(ids => {
      const next = new Set(ids)
      if (nowVoted) next.add(projectId); else next.delete(projectId)
      return next
    })
    setSelectedProject(p => p?.id === projectId ? { ...p, vote_count: p.vote_count + delta } : p)
  }

  const filtered = projects.filter(p => {
    if (catFilter !== 'all' && p.category !== catFilter) return false
    if (pltFilter !== 'all' && p.platform !== pltFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return p.title.toLowerCase().includes(q) ||
             p.description.toLowerCase().includes(q) ||
             (p.tags ?? []).some(tag => tag.toLowerCase().includes(q))
    }
    return true
  })

  const sortTabs: { key: Sort; emoji: string; label: string }[] = [
    { key: 'hot',  emoji: '🔥', label: t('sort_hot')  },
    { key: 'new',  emoji: '✨', label: t('sort_new')  },
    { key: 'week', emoji: '📈', label: t('sort_week') },
    { key: 'top',  emoji: '🏆', label: t('sort_top')  },
  ]

  const totalProjects = projects.length

  return (
    <>
      {/* Ambient background blobs */}
      <div className="glow glow-1" />
      <div className="glow glow-2" />
      <div className="glow glow-3" />

      {/* ── HERO ── */}
      <div className="cd-hero">
        <div className="cd-hero-badge">
          <span className="cd-hero-badge-dot" />
          本週新增 {totalProjects} 個作品 · 社群成長中
        </div>
        <h1 className="cd-hero-title">
          探索 <span className="cd-gradient-text">AI 創作者</span><br />
          精選的作品集市
        </h1>
        <p className="cd-hero-subtitle">
          由獨立開發者、設計師和創作者使用 Bolt、Claude、v0、Lovable 等 AI 工具打造的作品。分享你的創作，為喜愛的作品投票，和社群一起成長。
        </p>
        <div className="cd-hero-actions">
          <button
            onClick={() => setSubmitOpen(true)}
            className="cd-btn-primary">
            ＋ 提交你的作品
          </button>
          <button
            onClick={() => setSort('week')}
            className="cd-btn-ghost">
            ✦ 本週精選
          </button>
        </div>

        {/* Stats */}
        <div className="cd-hero-stats">
          <div>
            <div className="cd-stat-num">{totalProjects}+</div>
            <div className="cd-stat-label">Projects</div>
          </div>
          <div>
            <div className="cd-stat-num">{PLATFORMS.length - 1}</div>
            <div className="cd-stat-label">Platforms</div>
          </div>
          <div>
            <div className="cd-stat-num">{projects.reduce((s, p) => s + p.vote_count, 0)}</div>
            <div className="cd-stat-label">Upvotes</div>
          </div>
          <div>
            <div className="cd-stat-num">{projects.reduce((s, p) => s + p.comment_count, 0)}</div>
            <div className="cd-stat-label">Comments</div>
          </div>
        </div>
      </div>

      {/* ── MAIN LAYOUT ── */}
      <div className="cd-main-layout" id="feed">

        {/* ── SIDEBAR ── */}
        <aside className="cd-sidebar">
          {/* Platforms */}
          <div className="cd-sidebar-section glass">
            <div className="cd-sidebar-label">
              <span>平台 Platforms</span>
              <span className="cd-sidebar-label-count">{PLATFORMS.length - 1}</span>
            </div>
            <div className="cd-platform-list">
              {PLATFORMS.map(({ key, label, color }) => (
                <button
                  key={key}
                  className={`cd-platform-pill${pltFilter === key ? ' active' : ''}`}
                  onClick={() => setPltFilter(key)}>
                  <div className="cd-platform-pill-left">
                    <span className="cd-platform-dot" style={{ background: color, boxShadow: pltFilter === key ? `0 0 8px ${color}` : 'none' }} />
                    <span>{label}</span>
                  </div>
                  <span className="cd-pill-count">
                    {key === 'all' ? projects.length : projects.filter(p => p.platform === key).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="cd-sidebar-divider" />

            {/* Categories */}
            <div className="cd-sidebar-label">
              <span>分類 Categories</span>
            </div>
            <div className="cd-category-list">
              {CATEGORIES.map(({ key, label }) => (
                <button
                  key={key}
                  className={`cd-category-pill${catFilter === key ? ' active' : ''}`}
                  onClick={() => setCatFilter(key)}>
                  <span>{label(t)}</span>
                  <span className="cd-pill-count">
                    {key === 'all' ? projects.length : projects.filter(p => p.category === key).length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── CONTENT ── */}
        <div>
          <div className="cd-content-header" id="categories">
            <div className="cd-content-tabs">
              {sortTabs.map(({ key, emoji, label }) => (
                <button
                  key={key}
                  className={`cd-content-tab${sort === key ? ' active' : ''}`}
                  onClick={() => setSort(key)}>
                  {emoji} {label}
                </button>
              ))}
            </div>
            <div className="cd-content-sort" style={{ fontSize: 13, color: '#6b7280' }}>
              {filtered.length} 個作品
            </div>
          </div>

          {loading ? (
            <div className="cd-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="cd-card" style={{ minHeight: 280 }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', aspectRatio: '16/10', animation: 'pulse 1.5s ease-in-out infinite' }} />
                  <div className="cd-card-body" style={{ gap: 10 }}>
                    <div style={{ height: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 8, width: '75%', animation: 'pulse 1.5s ease-in-out infinite' }} />
                    <div style={{ height: 12, background: 'rgba(255,255,255,0.04)', borderRadius: 6, width: '90%', animation: 'pulse 1.5s ease-in-out infinite' }} />
                    <div style={{ height: 12, background: 'rgba(255,255,255,0.04)', borderRadius: 6, width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#6b7280' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: '#9ca3af', marginBottom: 8 }}>沒有找到作品</div>
              <div style={{ fontSize: 14 }}>試試不同的篩選條件</div>
            </div>
          ) : (
            <div className="cd-grid">
              {filtered.map(project => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  userId={user?.id ?? null}
                  initialVoted={votedIds.has(project.id)}
                  onClick={() => setSelectedProject(project)}
                  onVoteChange={handleVoteChange}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── MODALS ── */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          userId={user?.id ?? null}
          voted={votedIds.has(selectedProject.id)}
          onClose={() => setSelectedProject(null)}
          onVoteChange={handleVoteChange}
        />
      )}
      <SubmitModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        userId={user?.id ?? null}
        onSuccess={loadProjects}
      />
    </>
  )
}
