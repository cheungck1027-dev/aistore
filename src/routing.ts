import { defineRouting } from 'next-intl/routing'
import { createNavigation } from 'next-intl/navigation'

export const routing = defineRouting({
  locales: ['zh-TW', 'en', 'zh-CN'],
  defaultLocale: 'zh-TW',
  localePrefix: 'always',
  pathnames: {
    '/':              '/',
    '/browse':        '/browse',
    '/creator':       '/creator',
    '/creator/new':   '/creator/new',
    '/account':       '/account',
    '/auth/login':    '/auth/login',
    '/auth/register': '/auth/register',
    '/about':         '/about',
    '/faq':           '/faq',
    '/contact':       '/contact',
    '/privacy':       '/privacy',
    '/terms':         '/terms',
  },
})

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing)
