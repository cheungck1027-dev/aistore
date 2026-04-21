import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '服務條款',
  description: 'AIHub 社群服務條款 — 使用平台前請詳閱。',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen py-16 px-4 bg-gray-50">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">服務條款</h1>
        <p className="text-sm text-gray-500 mb-10">最後更新：2026 年 4 月 21 日</p>

        <section className="prose prose-sm md:prose max-w-none text-gray-700 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">1. 接受條款</h2>
            <p>歡迎使用 AIHub 社群。使用本平台即表示您同意本條款。若不同意，請停止使用。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">2. 帳戶註冊</h2>
            <p>您必須年滿 13 歲才能註冊。您有責任維護帳戶安全，並對帳戶下的所有活動負責。請勿與他人分享密碼。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">3. 使用者內容</h2>
            <p>您對上傳的作品擁有所有權。上傳內容即授權 AIHub 在平台上顯示、推廣您的作品。您保證擁有所上傳內容的合法權利。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">4. 禁止行為</h2>
            <p>您同意不會：</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>發布違法、色情、仇恨或惡意內容</li>
              <li>侵犯他人智慧財產權</li>
              <li>散布病毒、惡意軟體</li>
              <li>進行詐騙、洗錢或其他非法活動</li>
              <li>騷擾、威脅其他使用者</li>
              <li>濫用平台漏洞或進行逆向工程</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">5. 付款與佣金</h2>
            <p>創作者販售作品需連接 Stripe 帳戶。平台收取 10% 佣金，其餘 90% 歸創作者。退款依 Stripe 政策處理。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">6. 智慧財產權</h2>
            <p>AIHub 的商標、logo、平台設計受智慧財產權保護。未經授權不得複製或商業使用。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">7. 免責聲明</h2>
            <p>本平台以「現狀」提供，不保證永遠可用或無錯誤。AIHub 不為使用者內容的準確性或品質負責。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">8. 責任限制</h2>
            <p>在法律允許的最大範圍內，AIHub 的總責任不超過您在過去 12 個月支付的金額。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">9. 終止</h2>
            <p>我們保留在違反條款時暫停或終止帳戶的權利。您可隨時刪除帳戶。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">10. 爭議解決</h2>
            <p>金額超過 1,000 美元的爭議，應提交香港國際仲裁中心（HKIAC）仲裁，依香港法律解釋。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">11. 條款變更</h2>
            <p>我們可能更新本條款。重大變更會提前 30 天通知。繼續使用即表示接受更新。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">12. 聯繫我們</h2>
            <p>如對本條款有疑問，請聯繫：contact@aihub.example</p>
          </div>
        </section>
      </div>
    </div>
  )
}
