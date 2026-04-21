import type { Metadata } from 'next'
import { Link } from '@/routing'

export const metadata: Metadata = { title: '關於 AIHub | AIHub 社群' }

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="mb-8">
        <Link href="/" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">← 返回首頁</Link>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">關於 AIHub</h1>
      <p className="text-gray-500 text-sm mb-10">連結中文 AI 創作者，展示並變現你的 AI 作品。</p>

      <div className="prose prose-gray max-w-none space-y-10 text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">使命</h2>
          <p>
            AIHub 的使命是連結全球中文 AI 創作者，讓每個人都能展示、分享並從自己用 AI
            打造的專案中獲得收入。我們相信 AI 工具降低了創作門檻，而社群與市場機制則讓作品真正被看見。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">故事</h2>
          <p>
            AIHub 於 2025 年誕生於香港。一群熱愛 AI 的創作者發現——即使每天都有數以萬計的
            AI 作品被做出來，卻缺少一個專門讓中文創作者展示與變現的地方。於是我們動手做了這個社群，
            希望推動 AI 創作者經濟的普及。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">核心價值</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>開放</strong>：任何人都可以加入、瀏覽、提交，無需審核門檻。</li>
            <li><strong>創作者優先</strong>：收益以創作者為中心，平台僅收取最低必要費用。</li>
            <li><strong>低摩擦</strong>：30 秒提交、即刻上線，讓好作品快速被看到。</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">團隊</h2>
          <p>
            我們是一群選擇匿名的創辦人，來自不同的城市，卻共享同一個願景——
            讓 AI 創作者能靠自己的作品生活。更多成員資訊將陸續公開。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">社群數字</h2>
          <div className="grid grid-cols-3 gap-4 not-prose">
            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <div className="text-3xl font-extrabold text-indigo-600">1,200+</div>
              <div className="text-sm text-gray-500 mt-1">上架作品</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <div className="text-3xl font-extrabold text-indigo-600">500+</div>
              <div className="text-sm text-gray-500 mt-1">創作者</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <div className="text-3xl font-extrabold text-indigo-600">25+</div>
              <div className="text-sm text-gray-500 mt-1">國家與地區</div>
            </div>
          </div>
        </section>

        <section className="not-prose bg-indigo-50 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">成為 AIHub 的一員</h2>
          <p className="text-gray-600 mb-6">無論你是創作者還是愛好者，都歡迎加入。</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg">
              免費加入
            </Link>
            <Link href="/creator/new" className="inline-block bg-white hover:bg-gray-50 text-indigo-600 border border-indigo-600 font-semibold px-6 py-3 rounded-lg">
              提交作品
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
