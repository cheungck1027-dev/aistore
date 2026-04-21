'use client'

import { useState, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import { Link, useRouter } from '@/routing'
import { toast } from 'sonner'

interface Props {
  initialRole: 'buyer' | 'creator'
}

export default function RegisterForm({ initialRole }: Props) {
  const t = useTranslations('auth')
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [role, setRole] = useState<'buyer' | 'creator'>(initialRole)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim()) { toast.error('請填寫用戶名稱'); return }
    if (password.length < 6) { toast.error('密碼最少需要 6 個字元'); return }

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName || username, username, role },
      },
    })

    if (error) {
      // Give user-friendly messages for common Supabase errors
      let msg = error.message
      if (msg.includes('invalid') && msg.toLowerCase().includes('email')) {
        msg = '郵箱格式無效，請使用正確的電郵地址（例如：yourname@gmail.com）'
      } else if (msg.includes('already registered') || msg.includes('already exists')) {
        msg = '此電郵已被註冊，請直接登入或使用其他電郵'
      } else if (msg.includes('Password')) {
        msg = '密碼至少需要 6 個字元'
      }
      toast.error('註冊失敗：' + msg)
      setLoading(false)
      return
    }

    if (data.user) {
      const { error: profileError } = await (supabase.from('profiles') as any).upsert({
        id: data.user.id,
        username: username.toLowerCase().replace(/\s+/g, '_'),
        display_name: displayName || username,
        role,
      })
      if (profileError) {
        toast.error('帳號建立後設定個人資料失敗，請聯絡支援')
      }
      toast.success('帳號建立成功！歡迎加入 AIStore 🎉')
      router.push({ pathname: '/' })
      router.refresh()
    } else {
      toast.success('請檢查你的電郵以確認帳號！')
      router.push({ pathname: '/auth/login' })
    }
    setLoading(false)
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
  }

  async function handleGithubLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-blue-50 px-4 py-10">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
        <div className="text-center text-3xl mb-3">✦</div>
        <h1 className="text-2xl font-extrabold text-center text-gray-900 mb-2">{t('register_title')}</h1>
        <p className="text-gray-500 text-center text-sm mb-6">AIStore</p>

        {/* Role Selection */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3 text-center">{t('choose_role')}</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('buyer')}
              className={`border-2 rounded-2xl p-4 text-center transition-all ${
                role === 'buyer'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="text-2xl mb-1">🛒</div>
              <div className="font-bold text-sm text-gray-900">{t('buyer_role')}</div>
              <div className="text-xs text-gray-500 mt-1">{t('buyer_desc')}</div>
            </button>
            <button
              type="button"
              onClick={() => setRole('creator')}
              className={`border-2 rounded-2xl p-4 text-center transition-all ${
                role === 'creator'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="text-2xl mb-1">🚀</div>
              <div className="font-bold text-sm text-gray-900">{t('creator_role')}</div>
              <div className="text-xs text-gray-500 mt-1">{t('creator_desc')}</div>
            </button>
          </div>
        </div>

        {/* OAuth */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={handleGoogleLogin}
            className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm font-semibold hover:bg-gray-50 transition">
            <span className="font-bold">G</span> {t('google_login')}
          </button>
          <button onClick={handleGithubLogin}
            className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-2.5 text-sm font-semibold hover:bg-gray-50 transition">
            <span>⬡</span> {t('github_login')}
          </button>
        </div>

        <div className="relative flex items-center my-4">
          <div className="flex-1 border-t border-gray-200" />
          <span className="px-3 text-xs text-gray-400">{t('or_email')}</span>
          <div className="flex-1 border-t border-gray-200" />
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">{t('display_name')}</label>
            <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)}
              autoComplete="off"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
              placeholder="顯示名稱（可留空）" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">{t('username')} <span className="text-red-500">*</span></label>
            <input type="text" required value={username} onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
              placeholder="英文、數字（唯一）" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">{t('email')} <span className="text-red-500">*</span></label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
              placeholder="your@email.com" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">{t('password')} <span className="text-red-500">*</span></label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition pr-11"
                placeholder="最少 6 個字元"
              />
              <button type="button" onClick={() => setShowPassword(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-700 text-white py-3 rounded-xl font-bold text-base disabled:opacity-60 hover:shadow-lg transition">
            {loading ? '建立中...' : t('create_account')}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-4">
          {t('terms')} <span className="underline cursor-pointer">{t('terms_link')}</span> {t('and')} <span className="underline cursor-pointer">{t('privacy_link')}</span>
        </p>

        <p className="text-center text-sm text-gray-500 mt-5">
          {t('already_have')} <Link href="/auth/login" className="text-primary-600 font-semibold">{t('login_link')}</Link>
        </p>
      </div>
    </div>
  )
}
