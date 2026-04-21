'use client'

import { useEffect } from 'react'
import { Link } from '@/routing'

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          發生了一些問題
        </h1>
        <p className="text-gray-600 mb-6">
          系統遇到錯誤，請稍後再試，或回到首頁繼續瀏覽。
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            重試
          </button>
          <Link
            href={{ pathname: '/' }}
            className="px-6 py-2.5 bg-white text-gray-900 font-medium rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
          >
            回到首頁
          </Link>
        </div>
      </div>
    </div>
  )
}
