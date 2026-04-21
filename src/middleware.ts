import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import { routing } from './routing'

const intlMiddleware = createMiddleware(routing)

const WINDOW_MS = 60_000
const MAX_REQUESTS = 60

type Bucket = { count: number; reset: number }
const buckets: Map<string, Bucket> = new Map()

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  const real = req.headers.get('x-real-ip')
  if (real) return real
  return req.ip ?? '127.0.0.1'
}

function checkRateLimit(ip: string): {
  allowed: boolean
  remaining: number
  reset: number
} {
  const now = Date.now()
  const existing = buckets.get(ip)

  if (!existing || existing.reset <= now) {
    const reset = now + WINDOW_MS
    buckets.set(ip, { count: 1, reset })
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.reset <= now) buckets.delete(k)
      }
    }
    return { allowed: true, remaining: MAX_REQUESTS - 1, reset }
  }

  existing.count += 1
  if (existing.count > MAX_REQUESTS) {
    return { allowed: false, remaining: 0, reset: existing.reset }
  }
  return {
    allowed: true,
    remaining: MAX_REQUESTS - existing.count,
    reset: existing.reset,
  }
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/api/')) {
    const ip = getClientIp(req)
    const { allowed, remaining, reset } = checkRateLimit(ip)

    if (!allowed) {
      const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000))
      return new NextResponse(
        JSON.stringify({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please retry later.',
          retry_after: retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(retryAfter),
            'X-RateLimit-Limit': String(MAX_REQUESTS),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.ceil(reset / 1000)),
          },
        }
      )
    }

    const res = NextResponse.next()
    res.headers.set('X-RateLimit-Limit', String(MAX_REQUESTS))
    res.headers.set('X-RateLimit-Remaining', String(remaining))
    res.headers.set('X-RateLimit-Reset', String(Math.ceil(reset / 1000)))
    return res
  }

  return intlMiddleware(req)
}

export const config = {
  matcher: [
    '/((?!_next|_vercel|auth/callback|.*\\..*).*)',
  ],
}
