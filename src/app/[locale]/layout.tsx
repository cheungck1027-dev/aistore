import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/routing'
import { Toaster } from 'sonner'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import BackToTop from '@/components/layout/BackToTop'

interface Props {
  children: React.ReactNode
  params: { locale: string }
}

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'home' })
  return {
    title: { default: 'AIHub 社群 — AI 作品展示平台', template: '%s | AIHub 社群' },
    description: t('hero_subtitle'),
    keywords: ['AI 作品', 'AI 社群', 'AI 創作', '作品展示', 'AI community'],
    openGraph: {
      siteName: 'AIHub 社群',
      locale: locale === 'zh-TW' ? 'zh_TW' : locale === 'zh-CN' ? 'zh_CN' : 'en_US',
    },
  }
}

export default async function LocaleLayout({ children, params: { locale } }: Props) {
  if (!routing.locales.includes(locale as any)) notFound()

  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <Toaster position="bottom-right" richColors />
      <BackToTop />
      <Analytics />
      <SpeedInsights />
    </NextIntlClientProvider>
  )
}
