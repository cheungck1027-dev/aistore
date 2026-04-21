'use client'

import { useEffect } from 'react'

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[root error]', error)
  }, [error])

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 520 }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>⚠️</div>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 10,
            color: '#111827',
          }}
        >
          發生錯誤 / Something went wrong
        </h1>
        <p style={{ color: '#6b7280', marginBottom: 24, lineHeight: 1.6 }}>
          抱歉，系統遇到問題。請嘗試重新載入。
          <br />
          Sorry, we hit an unexpected issue. Please try again.
        </p>
        {error?.digest && (
          <p style={{ color: '#9ca3af', fontSize: 12, marginBottom: 16 }}>
            Error ID: {error.digest}
          </p>
        )}
        <div
          style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <button
            onClick={reset}
            style={{
              background: '#4f46e5',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 12,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            重試 / Retry
          </button>
          <a
            href="/"
            style={{
              background: '#f3f4f6',
              color: '#111827',
              padding: '12px 24px',
              borderRadius: 12,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            返回首頁 / Home
          </a>
        </div>
      </div>
    </div>
  )
}
