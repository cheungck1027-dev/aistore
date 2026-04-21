'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Link, usePathname, useRouter } from '@/routing'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

const LOCALES = [
  { code: 'zh-TW', label: '繁中' },
  { code: 'en',    label: 'EN'   },
  { code: 'zh-CN', label: '简中' },
]

interface NavbarProps {
  onSubmitClick?: () => void
}

export default function Navbar({ onSubmitClick }: NavbarProps) {
  const t             = useTranslations('nav')
  const pathname      = usePathname()
  const router        = useRouter()
  const currentLocale = useLocale()

  const supabase = useMemo(() => createClient(), [])

  const [user,        setUser]       = useState<User | null>(null)
  const [username,    setUsername]   = useState<string>('')
  const [avatarColor, setAvatarColor] = useState('#6366f1')
  const [ddOpen,      setDdOpen]     = useState(false)
  const ddRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
      if (data.user) loadProfile(data.user.id)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) loadProfile(u.id)
      else { setUsername(''); setAvatarColor('#6366f1') }
    })
    return () => subscription.unsubscribe()
  }, [supabase])

  async function loadProfile(uid: string) {
    const { data } = await supabase.from('profiles').select('username, avatar_color').eq('id', uid).single()
    const d = data as { username: string | null; avatar_color: string | null } | null
    if (d) {
      setUsername(d.username ?? '')
      setAvatarColor(d.avatar_color ?? '#6366f1')
    }
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDdOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function switchLocale(code: string) {
    router.replace(pathname as '/', { locale: code })
  }

  async function handleLogout() {
    setDdOpen(false)
    await supabase.auth.signOut()
    router.push({ pathname: '/' })
    router.refresh()
  }

  const avatarLetter = username?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? 'U'
  const displayName  = username || user?.email?.split('@')[0] || ''

  return (
    <nav className="cd-navbar">
      {/* Logo */}
      <Link href="/" className="cd-nav-brand">
        <div className="cd-nav-logo">AI</div>
        <span className="cd-nav-title">AIHub <span>社群</span></span>
      </Link>

      {/* Nav Links */}
      <div className="cd-nav-links" style={{ display: 'none' }} id="cd-nav-links-desktop">
        <Link href={{ pathname: '/browse' }} className="cd-nav-link">🔍 瀏覽</Link>
        {user && <Link href={{ pathname: '/creator' }} className="cd-nav-link">🚀 創作者後台</Link>}
      </div>
      <style>{`@media(min-width:768px){#cd-nav-links-desktop{display:flex!important}}`}</style>

      {/* Search */}
      <div className="cd-nav-search" style={{ display: 'none' }} id="cd-search-desktop">
        <svg className="cd-nav-search-icon" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          placeholder={t('search_placeholder')}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const val = (e.target as HTMLInputElement).value.trim()
              // On homepage: local filter via event. Otherwise: navigate to /browse
              const isHome = !pathname || pathname === '/'
              if (isHome) {
                window.dispatchEvent(new CustomEvent('aihub:search', { detail: val }))
              } else {
                router.push({ pathname: '/browse', query: val ? { q: val } : {} } as any)
              }
            }
          }}
        />
      </div>
      <style>{`@media(min-width:768px){#cd-search-desktop{display:block!important}}`}</style>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
        {/* Lang Switcher */}
        <div className="cd-lang-switcher" id="cd-lang-desktop" style={{ display: 'none' }}>
          {LOCALES.map(({ code, label }) => (
            <button
              key={code}
              onClick={() => switchLocale(code)}
              className={`cd-lang-btn${currentLocale === code ? ' active' : ''}`}>
              {label}
            </button>
          ))}
        </div>
        <style>{`@media(min-width:640px){#cd-lang-desktop{display:flex!important}}`}</style>

        {/* Submit Button */}
        <button
          id="cd-submit-btn-desktop"
          style={{ display: 'none' }}
          onClick={() => {
            onSubmitClick?.()
            window.dispatchEvent(new CustomEvent('aihub:opensubmit'))
          }}
          className="cd-btn-primary">
          ＋ {t('submit')}
        </button>
        <style>{`@media(min-width:640px){#cd-submit-btn-desktop{display:inline-flex!important}}`}</style>

        {user ? (
          <div style={{ position: 'relative' }} ref={ddRef}>
            <button
              onClick={() => setDdOpen(v => !v)}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 4, background: 'none', border: 'none', cursor: 'pointer', borderRadius: '50%' }}>
              <div className="cd-avatar" style={{ background: avatarColor }}>
                {avatarLetter}
              </div>
              <svg width="12" height="12" fill="none" stroke="#9ca3af" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {ddOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                borderRadius: 16, minWidth: 220, zIndex: 50, overflow: 'hidden',
                background: '#16162a', border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)'
              }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="cd-avatar" style={{ background: avatarColor, width: 38, height: 38, fontSize: 14 }}>
                      {avatarLetter}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                      <div style={{ fontSize: 12, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '4px 0' }}>
                  <Link href="/account" onClick={() => setDdOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: '#d1d5db', textDecoration: 'none', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => (e.currentTarget.style.background = '')}>
                    👤 {t('profile')}
                  </Link>
                  <button
                    onClick={() => {
                      setDdOpen(false)
                      onSubmitClick?.()
                      window.dispatchEvent(new CustomEvent('aihub:opensubmit'))
                    }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: '#d1d5db', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => (e.currentTarget.style.background = '')}>
                    🚀 {t('submit')}
                  </button>
                </div>
                <div style={{ padding: '4px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button onClick={handleLogout}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(248,113,113,0.08)')}
                    onMouseLeave={e => (e.currentTarget.style.background = '')}>
                    🚪 {t('logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link href="/auth/login" className="cd-nav-link">{t('login')}</Link>
            <Link href="/auth/register" className="cd-btn-primary" style={{ padding: '6px 14px', fontSize: 13 }}>
              {t('register')}
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
