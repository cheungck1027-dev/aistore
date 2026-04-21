import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'AIHub 社群 — AI 作品展示平台'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'linear-gradient(135deg, #4338ca 0%, #7c3aed 45%, #db2777 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
          padding: 80,
        }}
      >
        <div
          style={{
            fontSize: 36,
            opacity: 0.85,
            letterSpacing: 8,
            marginBottom: 24,
          }}
        >
          AIHUB COMMUNITY
        </div>
        <div
          style={{
            fontSize: 128,
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: -2,
            display: 'flex',
          }}
        >
          AIHub 社群
        </div>
        <div
          style={{
            fontSize: 36,
            opacity: 0.9,
            marginTop: 32,
            textAlign: 'center',
          }}
        >
          AI 作品展示 · 創作者社群 · 即時發現
        </div>
      </div>
    ),
    { ...size }
  )
}
