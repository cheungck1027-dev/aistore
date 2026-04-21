import type { Metadata } from 'next'
import { Link } from '@/routing'

export const metadata: Metadata = { title: '聯絡我們 | AIHub 社群' }

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="mb-8">
        <Link href="/" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">← 返回首頁</Link>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">聯絡我們</h1>
      <p className="text-gray-500 text-sm mb-10">有任何問題、合作或回饋都歡迎直接發信給我們。</p>

      <div className="prose prose-gray max-w-none space-y-8 text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">電郵聯絡</h2>
          <ul className="list-disc pl-5 space-y-2 not-prose">
            <li>
              <strong>商務合作：</strong>
              <a href="mailto:hello@aihub.community" className="text-indigo-600 hover:text-indigo-800 ml-1">hello@aihub.community</a>
            </li>
            <li>
              <strong>使用問題 / 技術支援：</strong>
              <a href="mailto:support@aihub.community" className="text-indigo-600 hover:text-indigo-800 ml-1">support@aihub.community</a>
            </li>
            <li>
              <strong>私隱相關：</strong>
              <a href="mailto:privacy@aihub.community" className="text-indigo-600 hover:text-indigo-800 ml-1">privacy@aihub.community</a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">回覆時間</h2>
          <p>我們通常會在 <strong>48 小時內</strong> 回覆你的郵件。若遇到週末或假日，回覆時間可能稍有延遲，敬請見諒。</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">其他資源</h2>
          <ul className="list-disc pl-5 space-y-2 not-prose">
            <li>先看看 <Link href="/faq" className="text-indigo-600 hover:text-indigo-800">常見問題 FAQ</Link>，也許你的疑問已有答案。</li>
            <li>追蹤我們的社群（即將推出）獲取最新消息。</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
