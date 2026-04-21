import { Link } from '@/routing'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md">
        <div className="text-7xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
          404
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          找不到頁面
        </h1>
        <p className="text-gray-600 mb-6">
          你要找的頁面不存在或已被移除。
        </p>
        <Link
          href={{ pathname: '/' }}
          className="inline-block px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          回到首頁
        </Link>
      </div>
    </div>
  )
}
