'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

const CATEGORIES = ['網頁應用', '小遊戲', 'AI 工具', '視覺設計', '聊天機器人', '其他']
const PLATFORMS  = ['Bolt.new', 'Vercel v0', 'Lovable', 'Replit Agent', 'Claude', 'ChatGPT', 'Google AI Studio', 'Cursor', 'Windsurf', 'GitHub Copilot', '其他']

interface SubmitModalProps {
  open: boolean
  onClose: () => void
  userId: string | null
  onSuccess?: () => void
}

export default function SubmitModal({ open, onClose, userId, onSuccess }: SubmitModalProps) {
  const t = useTranslations('submit')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', demo_url: '', screenshot_url: '',
    category: '', platform: '', source_url: '', tags: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.title.trim())       e.title = '請輸入作品名稱'
    if (!form.description.trim()) e.description = '請輸入作品介紹'
    if (!form.demo_url.trim() || !/^https?:\/\/.+/.test(form.demo_url)) e.demo_url = '請輸入有效的網址'
    if (!form.category)           e.category = '請選擇分類'
    return e
  }

  async function handleSubmit() {
    if (!userId) { toast.error(t('login_required')); return }
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      const supabase = createClient() as any
      const tags = form.tags.split(',').map(s => s.trim()).filter(Boolean)
      const { error } = await supabase.from('projects').insert({
        user_id: userId, title: form.title.trim(), description: form.description.trim(),
        demo_url: form.demo_url.trim(), screenshot_url: form.screenshot_url.trim() || null,
        category: form.category, platform: form.platform || '其他',
        source_url: form.source_url.trim() || null, tags,
      })
      if (error) throw error
      toast.success(t('success'))
      setForm({ title: '', description: '', demo_url: '', screenshot_url: '', category: '', platform: '', source_url: '', tags: '' })
      onClose()
      onSuccess?.()
    } catch {
      toast.error(t('error'))
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="cd-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="cd-modal cd-modal-submit" style={{ position: 'relative' }}>
        {/* Header */}
        <div className="cd-submit-header">
          <button className="cd-modal-close" onClick={onClose}>✕</button>
          <h2>🚀 {t('title')}</h2>
          <p>{t('subtitle')}</p>
        </div>

        {/* Body */}
        <div className="cd-submit-body">
          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_title')} <span className="req">*</span></label>
            <input className="cd-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder={t('field_title_placeholder')} />
            {errors.title && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.title}</p>}
          </div>

          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_desc')} <span className="req">*</span></label>
            <textarea className="cd-textarea" value={form.description} onChange={e => set('description', e.target.value)} placeholder={t('field_desc_placeholder')} rows={3} />
            {errors.description && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.description}</p>}
          </div>

          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_demo_url')} <span className="req">*</span></label>
            <input className="cd-input" type="url" value={form.demo_url} onChange={e => set('demo_url', e.target.value)} placeholder={t('field_demo_placeholder')} />
            {errors.demo_url && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.demo_url}</p>}
          </div>

          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_screenshot')}</label>
            <input className="cd-input" type="url" value={form.screenshot_url} onChange={e => set('screenshot_url', e.target.value)} placeholder={t('field_screenshot_placeholder')} />
            <p style={{ fontSize: 12, color: '#6b7280' }}>{t('field_screenshot_hint')}</p>
          </div>

          <div className="cd-form-grid-2">
            <div className="cd-form-row">
              <label className="cd-form-label">{t('field_category')} <span className="req">*</span></label>
              <select className="cd-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">請選擇</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p style={{ color: '#f87171', fontSize: 12 }}>{errors.category}</p>}
            </div>
            <div className="cd-form-row">
              <label className="cd-form-label">{t('field_platform')}</label>
              <select className="cd-select" value={form.platform} onChange={e => set('platform', e.target.value)}>
                <option value="">請選擇</option>
                {PLATFORMS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_source')}</label>
            <input className="cd-input" type="url" value={form.source_url} onChange={e => set('source_url', e.target.value)} placeholder={t('field_source_placeholder')} />
          </div>

          <div className="cd-form-row">
            <label className="cd-form-label">{t('field_tags')}</label>
            <input className="cd-input" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder={t('field_tags_placeholder')} />
          </div>
        </div>

        {/* Footer */}
        <div className="cd-submit-footer">
          <span style={{ fontSize: 12, color: '#6b7280' }}>只有你能看到草稿</span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="cd-btn-ghost" onClick={onClose}>取消</button>
            <button className="cd-btn-primary" onClick={handleSubmit} disabled={loading}
              style={{ opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? '提交中...' : t('submit_btn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
