'use client'

import { useTranslations } from 'next-intl'
import { Link, usePathname, useRouter } from '@/routing'

export default function Footer() {
  const t = useTranslations('home')
  const pathname = usePathname()
  const router = useRouter()

  return (
    <footer className="bg-gray-900 text-gray-400 py-14 px-4 mt-auto">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <div>
                <div className="text-white font-bold text-base">AIHub 社群</div>
              </div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{t('footer_tagline')}</p>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">產品</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href={{ pathname: '/browse' }} className="hover:text-white transition-colors">瀏覽作品</Link></li>
              <li><Link href={{ pathname: '/creator' }} className="hover:text-white transition-colors">創作者後台</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">社群</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href={{ pathname: '/about' }} className="hover:text-white transition-colors">關於我們</Link></li>
              <li><Link href={{ pathname: '/faq' }} className="hover:text-white transition-colors">常見問題</Link></li>
              <li><Link href={{ pathname: '/contact' }} className="hover:text-white transition-colors">{t('footer_contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">法律</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href={{ pathname: '/privacy' }} className="hover:text-white transition-colors">{t('footer_privacy')}</Link></li>
              <li><Link href={{ pathname: '/terms' }} className="hover:text-white transition-colors">{t('footer_terms')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">語言</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => router.replace(pathname as '/', { locale: 'zh-TW' })}
                  className="hover:text-white transition-colors">繁中</button>
              </li>
              <li>
                <button
                  onClick={() => router.replace(pathname as '/', { locale: 'zh-CN' })}
                  className="hover:text-white transition-colors">简中</button>
              </li>
              <li>
                <button
                  onClick={() => router.replace(pathname as '/', { locale: 'en' })}
                  className="hover:text-white transition-colors">EN</button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-600">{t('footer_rights')}</div>
          <div className="text-xs text-gray-600">
            Made with <span className="text-pink-500">{"\u2665"}</span> in Hong Kong
          </div>
        </div>
      </div>
    </footer>
  )
}
