import type { Metadata } from 'next'
import { Link } from '@/routing'

export const metadata: Metadata = { title: '常見問題 FAQ | AIHub 社群' }

type QA = { q: string; a: string }

const general: QA[] = [
  { q: '什麼是 AIHub？', a: 'AIHub 是一個連結中文 AI 創作者的社群與市集，你可以在這裡展示、分享以及販售用 AI 打造的作品。' },
  { q: '誰可以使用 AIHub？', a: '任何使用 AI 工具創作的人都可以使用，包括個人開發者、設計師、學生、獨立工作者，以及只想瀏覽優質 AI 作品的讀者。' },
  { q: 'AIHub 是免費的嗎？', a: '是的，瀏覽、註冊與提交作品都完全免費。只有在你選擇販售付費作品時，平台才會收取小額佣金。' },
]

const creators: QA[] = [
  { q: '如何提交作品？', a: '登入後，點選「提交作品」，填寫名稱、介紹、Demo 連結與分類，30 秒即可上線。' },
  { q: '作品定價與佣金如何計算？', a: '免費或付費由你自行決定。若為付費作品，平台僅收取 10% 佣金；其餘 90% 歸創作者所有。' },
  { q: '付款排程是什麼？', a: '每月結算一次，月底累計滿 USD 20 即可申請提領，約 3–5 個工作天入帳。' },
  { q: '我要如何編輯或刪除作品？', a: '進入「我的作品」頁面，點選對應作品即可編輯內容或永久刪除；刪除後資料不可恢復。' },
]

const buyers: QA[] = [
  { q: '如何購買付費作品？', a: '在作品頁面點選「購買」，使用信用卡或其他支援的支付方式結帳即可。' },
  { q: '退款政策是什麼？', a: '若作品無法存取或與描述嚴重不符，可在購買後 14 天內申請退款。' },
  { q: '支援哪些付款方式？', a: '目前支援 Visa、Mastercard、American Express 及部分地區的 Apple Pay / Google Pay。' },
  { q: '如何存取已購買的作品？', a: '登入後進入「我的購買」，即可看到所有已購作品的存取連結與授權金鑰。' },
  { q: '付費作品包含什麼？', a: '依作品而定，可能包含 Demo 完整版、原始碼、授權金鑰、素材檔或社群支援，以作品頁面標示為準。' },
]

function Section({ title, items, startIndex }: { title: string; items: QA[]; startIndex: number }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
      <div className="space-y-3">
        {items.map((item, i) => (
          <details key={i} className="group bg-white border border-gray-200 rounded-lg p-4 open:shadow-sm">
            <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-medium text-gray-900">
              <span>{startIndex + i + 1}. {item.q}</span>
              <span className="text-indigo-600 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-gray-700 leading-relaxed">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default function FAQPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="mb-8">
        <Link href="/" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">← 返回首頁</Link>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">常見問題 FAQ</h1>
      <p className="text-gray-500 text-sm mb-10">找不到答案？歡迎透過 <Link href="/contact" className="text-indigo-600 hover:text-indigo-800">聯絡我們</Link> 聯繫。</p>

      <Section title="一般問題" items={general} startIndex={0} />
      <Section title="創作者" items={creators} startIndex={general.length} />
      <Section title="購買者" items={buyers} startIndex={general.length + creators.length} />
    </div>
  )
}
