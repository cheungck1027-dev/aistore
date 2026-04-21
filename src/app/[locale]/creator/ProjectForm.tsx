'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ['網頁應用', '小遊戲', 'AI 工具', '視覺設計', '聊天機器人', '其他']
const PLATFORMS  = ['Bolt.new', 'Vercel v0', 'Lovable', 'Replit Agent', 'Claude', 'ChatGPT', 'Google AI Studio', 'Cursor', 'Windsurf', 'GitHub Copilot', '其他']
const CURRENCIES = ['usd', 'hkd', 'twd', 'cny', 'eur']

export interface ProjectFormInitial {
  id?: string
  title?: string
  description?: string
  demo_url?: string
  source_url?: string
  screenshot_url?: string
  category?: string
  platform?: string
  tags?: string[]
  price_cents?: number
  currency?: string
  premium_content?: string
  premium_url?: string
  status?: string
}

export default function ProjectForm({
  locale,
  userId,
  mode,
  initial,
}: {
  locale: string
  userId: string
  mode: 'create' | 'edit'
  initial?: ProjectFormInitial
}) {
  const router = useRouter()
  const supabase = createClient() as any
  const fileRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    demo_url: initial?.demo_url ?? '',
    source_url: initial?.source_url ?? '',
    screenshot_url: initial?.screenshot_url ?? '',
    category: initial?.category ?? '',
    platform: initial?.platform ?? '',
    tags: (initial?.tags ?? []).join(', '),
    price_dollars: initial?.price_cents ? (initial.price_cents / 100).toFixed(2) : '0',
    currency: initial?.currency ?? 'usd',
    premium_content: initial?.premium_content ?? '',
    premium_url: initial?.premium_url ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function set(k: string, v: string) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith('image/')) { toast.error('只能上傳圖片'); return }
    if (file.size > 5 * 1024 * 1024) { toast.error('圖片過大（最大 5MB）'); return }

    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${userId}/${Date.now()}.${ext}`
    const { data, error } = await supabase.storage.from('project-images').upload(path, file, { cacheControl: '3600', upsert: false })
    if (error) {
      toast.error('上傳失敗：' + error.message + '（確認 Supabase 有個叫 "project-images" 嘅 public bucket）')
      setUploading(false)
      return
    }
    const { data: pub } = supabase.storage.from('project-images').getPublicUrl(data.path)
    set('screenshot_url', pub.publicUrl)
    setUploading(false)
    toast.success('已上傳')
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.title.trim() || form.title.length < 3) e.title = '標題至少 3 個字'
    if (!form.description.trim() || form.description.length < 10) e.description = '描述至少 10 個字'
    if (!form.demo_url.trim() || !/^https?:\/\/.+/.test(form.demo_url)) e.demo_url = '請輸入有效嘅 URL'
    if (form.source_url && !/^https?:\/\/.+/.test(form.source_url)) e.source_url = 'URL 格式錯誤'
    if (form.premium_url && !/^https?:\/\/.+/.test(form.premium_url)) e.premium_url = 'URL 格式錯誤'
    if (!form.category) e.category = '請選擇分類'
    const price = parseFloat(form.price_dollars)
    if (isNaN(price) || price < 0) e.price_dollars = '價格必須 >= 0'
    return e
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)

    const tags = form.tags.split(',').map(s => s.trim()).filter(Boolean)
    const price_cents = Math.round(parseFloat(form.price_dollars || '0') * 100)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      demo_url: form.demo_url.trim(),
      source_url: form.source_url.trim() || null,
      screenshot_url: form.screenshot_url.trim() || null,
      category: form.category,
      platform: form.platform || '其他',
      tags,
      price_cents,
      currency: form.currency,
      premium_content: form.premium_content.trim() || null,
      premium_url: form.premium_url.trim() || null,
    }

    try {
      if (mode === 'create') {
        const { data, error } = await supabase
          .from('projects')
          .insert({ ...payload, user_id: userId, status: 'published' })
          .select('id, slug')
          .single()
        if (error) throw error
        toast.success('🎉 發佈成功！')
        router.push(`/${locale}/tool/${data.slug ?? data.id}`)
      } else {
        const { error } = await supabase.from('projects').update(payload).eq('id', initial!.id!)
        if (error) throw error
        toast.success('✅ 已更新')
        router.push(`/${locale}/creator`)
      }
    } catch (err: any) {
      toast.error(err.message || '操作失敗')
    } finally {
      setLoading(false)
    }
  }

  const price = parseFloat(form.price_dollars || '0')
  const platformFee = price > 0 ? (price * 0.1).toFixed(2) : '0.00'
  const earnings = price > 0 ? (price * 0.9).toFixed(2) : '0.00'

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ marginBottom: 16 }}>
        <Link href={`/${locale}/creator`} style={{ color: '#9ca3af', fontSize: 14, textDecoration: 'none' }}>← 返回後台</Link>
      </div>
      <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f9fafb', marginBottom: 8 }}>
        {mode === 'create' ? '🚀 發佈新作品' : '✏️ 編輯作品'}
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: 32 }}>分享你嘅 AI 作品，免費分享或者設定價格變現</p>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Basics */}
        <section className="glass" style={{ padding: 24, borderRadius: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>📝 基本資訊</h2>
          <div className="cd-form-row">
            <label className="cd-form-label">作品標題 <span className="req">*</span></label>
            <input className="cd-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="一個引人入勝嘅標題" maxLength={120} />
            {errors.title && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.title}</p>}
          </div>
          <div className="cd-form-row">
            <label className="cd-form-label">作品介紹 <span className="req">*</span></label>
            <textarea className="cd-textarea" value={form.description} onChange={e => set('description', e.target.value)} placeholder="你嘅作品係做咩嘅？點樣嘅用戶適合？" rows={5} />
            <p style={{ fontSize: 12, color: '#6b7280' }}>{form.description.length} 字</p>
            {errors.description && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.description}</p>}
          </div>
          <div className="cd-form-row">
            <label className="cd-form-label">Demo 連結 <span className="req">*</span></label>
            <input className="cd-input" type="url" value={form.demo_url} onChange={e => set('demo_url', e.target.value)} placeholder="https://..." />
            {errors.demo_url && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.demo_url}</p>}
          </div>
          <div className="cd-form-row">
            <label className="cd-form-label">原始碼連結（可選）</label>
            <input className="cd-input" type="url" value={form.source_url} onChange={e => set('source_url', e.target.value)} placeholder="https://github.com/..." />
            {errors.source_url && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.source_url}</p>}
          </div>
        </section>

        {/* Media */}
        <section className="glass" style={{ padding: 24, borderRadius: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>🖼 截圖</h2>
          {form.screenshot_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.screenshot_url} alt="preview" style={{ width: '100%', maxWidth: 400, borderRadius: 8, marginBottom: 12 }} />
          )}
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button type="button" className="cd-btn-ghost" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? '上傳中...' : '📤 上傳圖片'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f) }}
            />
          </div>
          <div className="cd-form-row">
            <label className="cd-form-label">或輸入圖片 URL</label>
            <input className="cd-input" type="url" value={form.screenshot_url} onChange={e => set('screenshot_url', e.target.value)} placeholder="https://..." />
          </div>
        </section>

        {/* Taxonomy */}
        <section className="glass" style={{ padding: 24, borderRadius: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f3f4f6', marginBottom: 16 }}>🏷 分類 & 標籤</h2>
          <div className="cd-form-grid-2">
            <div className="cd-form-row">
              <label className="cd-form-label">分類 <span className="req">*</span></label>
              <select className="cd-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">請選擇</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.category}</p>}
            </div>
            <div className="cd-form-row">
              <label className="cd-form-label">使用嘅 AI 平台</label>
              <select className="cd-select" value={form.platform} onChange={e => set('platform', e.target.value)}>
                <option value="">請選擇</option>
                {PLATFORMS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="cd-form-row">
            <label className="cd-form-label">標籤（用逗號分隔）</label>
            <input className="cd-input" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="nextjs, tailwind, openai" />
          </div>
        </section>

        {/* Monetization */}
        <section className="glass" style={{ padding: 24, borderRadius: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f3f4f6', marginBottom: 8 }}>💰 變現（可選）</h2>
          <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 16 }}>
            設定價格為 0 = 免費分享 · 價格 &gt; 0 = 啟用購買功能（需先喺後台連結 Stripe）
          </p>
          <div className="cd-form-grid-2">
            <div className="cd-form-row">
              <label className="cd-form-label">價格</label>
              <input className="cd-input" type="number" step="0.01" min="0" value={form.price_dollars} onChange={e => set('price_dollars', e.target.value)} />
              {errors.price_dollars && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.price_dollars}</p>}
            </div>
            <div className="cd-form-row">
              <label className="cd-form-label">幣值</label>
              <select className="cd-select" value={form.currency} onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          {price > 0 && (
            <div style={{ padding: 12, background: 'rgba(139,92,246,0.1)', borderRadius: 8, fontSize: 13, color: '#c4b5fd', marginTop: 8 }}>
              每次賣出：平台抽 10% ({form.currency.toUpperCase()} {platformFee}) · 你拎 {form.currency.toUpperCase()} {earnings}
            </div>
          )}
          {price > 0 && (
            <>
              <div className="cd-form-row" style={{ marginTop: 16 }}>
                <label className="cd-form-label">付費後解鎖內容（純文字，e.g. 使用說明、API key）</label>
                <textarea className="cd-textarea" value={form.premium_content} onChange={e => set('premium_content', e.target.value)} rows={4} />
              </div>
              <div className="cd-form-row">
                <label className="cd-form-label">或者解鎖連結（e.g. Google Drive、私人 GitHub repo）</label>
                <input className="cd-input" type="url" value={form.premium_url} onChange={e => set('premium_url', e.target.value)} placeholder="https://..." />
                {errors.premium_url && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.premium_url}</p>}
              </div>
            </>
          )}
        </section>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link href={`/${locale}/creator`} className="cd-btn-ghost">取消</Link>
          <button type="submit" className="cd-btn-primary" disabled={loading}>
            {loading ? '處理中...' : mode === 'create' ? '🚀 發佈' : '💾 儲存'}
          </button>
        </div>
      </form>
    </div>
  )
}
