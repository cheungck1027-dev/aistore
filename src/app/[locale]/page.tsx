import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/routing'
import { Sparkles, Zap, Users, Rocket } from 'lucide-react'

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'home' })
  return {
    title: 'AIHub 社群 — AI 作品展示平台',
    description: t('hero_subtitle'),
  }
}

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'home' })

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-20 md:py-32 px-4">
        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/80 backdrop-blur border border-indigo-200 rounded-full text-xs font-medium text-indigo-700 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('hero_badge')}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            {t('hero_title')}{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {t('hero_highlight')}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t('hero_subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={{ pathname: '/creator/new' }} className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all">
              {t('hero_submit_btn')}
            </Link>
            <Link href={{ pathname: '/browse' }} className="px-8 py-3.5 bg-white text-gray-900 font-semibold rounded-xl border border-gray-200 hover:border-gray-300 transition-all">
              {t('hero_explore_btn')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 bg-white border-y border-gray-100">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-bold text-indigo-600">500+</div>
            <div className="text-xs md:text-sm text-gray-600 mt-1">作品</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-purple-600">150+</div>
            <div className="text-xs md:text-sm text-gray-600 mt-1">創作者</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-pink-600">10K+</div>
            <div className="text-xs md:text-sm text-gray-600 mt-1">社群用戶</div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{t('how_title')}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('how1_title')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{t('how1_desc')}</p>
            </div>
            <div className="p-6 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('how2_title')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{t('how2_desc')}</p>
            </div>
            <div className="p-6 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-4">
                <Rocket className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('how3_title')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{t('how3_desc')}</p>
            </div>
          </div>
          <div className="text-center mt-10">
            <Link href={{ pathname: '/creator/new' }} className="inline-block px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow hover:shadow-lg transition-all">
              {t('how_cta')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
