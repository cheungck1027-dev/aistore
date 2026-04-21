'use client'

import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from '@/routing'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'login' | 'register'>('login')

  // Login fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Register fields
  const [nickname, setNickname] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [showRegPassword, setShowRegPassword] = useState(false)

  // Read ?tab= from URL
  useEffect(() => {
    if (searchParams.get('tab') === 'register') setTab('register')
  }, [searchParams])

  async function handleLogin(e: React.FormEvent | React.MouseEvent) {
    e.preventDefault()
    if (!email || !password) { toast.error('請填寫電郵及密碼'); return }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      let msg = error.message
      if (msg.includes('Invalid login credentials')) msg = '電郵或密碼不正確，請重試'
      else if (msg.includes('Email not confirmed')) msg = '請先確認你的電郵地址，再登入'
      toast.error(msg)
    } else {
      toast.success('歡迎回來！')
      router.push({ pathname: '/' })
      router.refresh()
    }
    setLoading(false)
  }

  async function handleRegister(e: React.FormEvent | React.MouseEvent) {
    e.preventDefault()
    if (!nickname.trim()) { toast.error('請輸入你的名稱'); return }
    if (!regEmail)        { toast.error('請輸入電郵地址'); return }
    if (regPassword.length < 8) { toast.error('密碼至少需要 8 個字元'); return }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email:    regEmail,
      password: regPassword,
      options:  { data: { full_name: nickname.trim() } },
    })
    if (error) {
      toast.error('註冊失敗：' + error.message)
    } else {
      toast.success('🎉 已發送確認電郵，請查收後點擊連結啟用帳號！')
    }
    setLoading(false)
  }

  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options:  { redirectTo: `${location.origin}/auth/callback` },
    })
    if (error) toast.error('Google 登入失敗：' + error.message)
  }

  async function handleForgotPassword() {
    if (!email) { toast.error('請先填寫上方的電郵地址'); return }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/account`,
    })
    if (error) toast.error('發送失敗：' + error.message)
    else       toast.success('✉️ 已發送重設密碼連結，請查收電郵')
    setLoading(false)
  }

  const inputCls = "w-full rounded-[.625rem] px-3.5 py-2.5 text-sm outline-none transition font-[inherit] text-gray-200 placeholder-gray-600"

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: '#09090f' }}>
      <div className="rounded-[1.25rem] p-8 w-full max-w-[420px]" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 32px 80px rgba(0,0,0,0.5)' }}>

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">AI</span>
          </div>
          <span className="font-bold text-lg text-white">AIHub <span className="text-indigo-400">社群</span></span>
        </div>

        {/* Tab pills */}
        <div className="flex gap-1 rounded-full p-1 mb-6" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <button onClick={() => setTab('login')}
            className={`flex-1 py-1.5 rounded-full text-sm font-medium transition-all ${tab === 'login' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>
            登入
          </button>
          <button onClick={() => setTab('register')}
            className={`flex-1 py-1.5 rounded-full text-sm font-medium transition-all ${tab === 'register' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>
            免費加入
          </button>
        </div>

        {/* ── LOGIN ── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <h2 className="text-xl font-bold text-white">歡迎回來 👋</h2>

            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1">電郵地址</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com" autoComplete="email"
                className={inputCls} style={{ background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.1)' }} />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1">密碼</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="輸入密碼" autoComplete="current-password"
                  className={inputCls + ' pr-10'} />
                <button type="button" onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 text-sm">
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              <div className="flex justify-end mt-1">
                <button type="button" onClick={handleForgotPassword}
                  className="text-xs text-indigo-600 hover:text-indigo-800 transition">
                  忘記密碼？
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-[.625rem] text-sm hover:bg-indigo-700 transition disabled:opacity-60">
              {loading ? '登入中...' : '登入'}
            </button>

            <div className="flex items-center gap-3 my-1">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-600">或</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <button type="button" onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2 font-semibold py-2.5 rounded-[.625rem] text-sm text-gray-300 transition" style={{ border: '1.5px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')} onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path d="M23.766 12.277c0-.816-.066-1.636-.207-2.438H12.24v4.621h6.458a5.52 5.52 0 0 1-2.394 3.622v3.01h3.878c2.269-2.09 3.584-5.168 3.584-8.815Z" fill="#4285F4"/>
                <path d="M12.24 24c3.24 0 5.963-1.07 7.95-2.907l-3.877-3.01c-1.075.72-2.451 1.14-4.073 1.14-3.13 0-5.784-2.114-6.732-4.956H1.516v3.107A12.002 12.002 0 0 0 12.24 24Z" fill="#34A853"/>
                <path d="M5.508 14.267A7.224 7.224 0 0 1 5.13 12c0-.79.136-1.558.378-2.267V6.626H1.516A12.008 12.008 0 0 0 .238 12c0 1.942.465 3.78 1.278 5.374l4.992-3.107Z" fill="#FBBC05"/>
                <path d="M12.24 4.776c1.766 0 3.35.607 4.598 1.799l3.447-3.45C18.2 1.19 15.477 0 12.24 0A11.998 11.998 0 0 0 1.516 6.626L5.508 9.733c.948-2.842 3.602-4.957 6.732-4.957Z" fill="#EA4335"/>
              </svg>
              使用 Google 帳號登入
            </button>
          </form>
        )}

        {/* ── REGISTER ── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <h2 className="text-xl font-bold text-white">加入社群 🚀</h2>

            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1">你的暱稱</label>
              <input type="text" value={nickname} onChange={e => setNickname(e.target.value)}
                placeholder="AI 愛好者" autoComplete="name"
                className={inputCls} style={{ background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.1)' }} />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1">電郵地址</label>
              <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)}
                placeholder="your@email.com" autoComplete="email"
                className={inputCls} style={{ background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.1)' }} />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1">密碼</label>
              <div className="relative">
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  value={regPassword} onChange={e => setRegPassword(e.target.value)}
                  placeholder="至少 8 個字元"
                  className={inputCls + ' pr-10'} />
                <button type="button" onClick={() => setShowRegPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 text-sm">
                  {showRegPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-[.625rem] text-sm hover:bg-indigo-700 transition disabled:opacity-60">
              {loading ? '建立帳號中...' : '建立免費帳號'}
            </button>

            <div className="flex items-center gap-3 my-1">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-600">或</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <button type="button" onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2 font-semibold py-2.5 rounded-[.625rem] text-sm text-gray-300 transition" style={{ border: '1.5px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')} onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path d="M23.766 12.277c0-.816-.066-1.636-.207-2.438H12.24v4.621h6.458a5.52 5.52 0 0 1-2.394 3.622v3.01h3.878c2.269-2.09 3.584-5.168 3.584-8.815Z" fill="#4285F4"/>
                <path d="M12.24 24c3.24 0 5.963-1.07 7.95-2.907l-3.877-3.01c-1.075.72-2.451 1.14-4.073 1.14-3.13 0-5.784-2.114-6.732-4.956H1.516v3.107A12.002 12.002 0 0 0 12.24 24Z" fill="#34A853"/>
                <path d="M5.508 14.267A7.224 7.224 0 0 1 5.13 12c0-.79.136-1.558.378-2.267V6.626H1.516A12.008 12.008 0 0 0 .238 12c0 1.942.465 3.78 1.278 5.374l4.992-3.107Z" fill="#FBBC05"/>
                <path d="M12.24 4.776c1.766 0 3.35.607 4.598 1.799l3.447-3.45C18.2 1.19 15.477 0 12.24 0A11.998 11.998 0 0 0 1.516 6.626L5.508 9.733c.948-2.842 3.602-4.957 6.732-4.957Z" fill="#EA4335"/>
              </svg>
              使用 Google 帳號快速加入
            </button>

            <p className="text-xs text-gray-400 text-center">
              即代表你同意我們的
              <a href="/zh-TW/privacy" className="text-indigo-600 hover:underline mx-1">私隱政策</a>及
              <a href="/zh-TW/terms" className="text-indigo-600 hover:underline mx-1">服務條款</a>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
