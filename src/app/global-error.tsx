'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[global error]', error)
  }, [error])

  return (
    <html lang="zh-TW">
      <body
        style={{
          margin: 0,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          background:
            'linear-gradient(135deg, #eef2ff 0%, #faf5ff 50%, #fdf2f8 100%)',
          minHeight: '100vh',
        }}
      >
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              maxWidth: 520,
              background: 'white',
              padding: 40,
              borderRadius: 16,
              boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
            }}
          >
            <div style={{ fontSize: 72, marginBottom: 16 }}>💥</div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                marginBottom: 10,
                color: '#111827',
              }}
            >
              系統發生嚴重錯誤
            </h1>
            <p
              style={{
                color: '#6b7280',
                marginBottom: 24,
                lineHeight: 1.6,
              }}
            >
              A critical error occurred. Please reload the page.
            </p>
            {error?.digest && (
              <p
                style={{
                  color: '#9ca3af',
                  fontSize: 12,
                  marginBottom: 16,
                  fontFamily: 'monospace',
                }}
              >
                {error.digest}
              </p>
            )}
            <button
              onClick={reset}
              style={{
                background: '#4f46e5',
                color: 'white',
                padding: '12px 28px',
                borderRadius: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                fontSize: 15,
              }}
            >
              重新載入 / Reload
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
