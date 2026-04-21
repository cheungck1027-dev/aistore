import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '隱私權政策',
  description: 'AIHub 社群隱私權政策 — 我們如何收集、使用和保護你的個人資料。',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-16 px-4 bg-gray-50">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">隱私權政策</h1>
        <p className="text-sm text-gray-500 mb-10">最後更新：2026 年 4 月 21 日</p>

        <section className="prose prose-sm md:prose max-w-none text-gray-700 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">1. 引言</h2>
            <p>歡迎使用 AIHub 社群（「本平台」）。我們尊重並保護您的隱私權。本政策說明我們如何收集、使用、儲存與分享您的個人資料。使用本平台即表示您同意本政策。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">2. 我們收集的資訊</h2>
            <p>我們可能收集以下類型的資訊：</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>帳戶資料（電子郵件、使用者名稱、頭像）</li>
              <li>作品內容（標題、描述、圖片、連結）</li>
              <li>使用數據（瀏覽紀錄、點讚、留言）</li>
              <li>付款資訊（透過 Stripe 處理，我們不儲存信用卡）</li>
              <li>技術資訊（IP 位址、瀏覽器類型、裝置資訊）</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">3. 我們如何使用資訊</h2>
            <p>我們使用您的資料來：提供與改善服務、處理交易、傳送通知、防止詐騙、遵守法律義務。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">4. 資料分享</h2>
            <p>我們不販售您的個人資料。我們可能在以下情況分享資料：取得您同意時、與受信任的服務供應商（如 Supabase、Stripe、Vercel）、依法律要求。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">5. Cookies</h2>
            <p>我們使用 cookies 來維持登入狀態、記錄偏好、分析使用情況。您可以在瀏覽器中停用 cookies，但部分功能可能無法正常運作。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">6. 您的權利</h2>
            <p>您有權：存取您的資料、更正不正確資料、要求刪除帳戶、匯出資料、撤回同意。如要行使這些權利，請透過 contact@aihub.example 聯繫我們。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">7. 資料保留</h2>
            <p>我們在提供服務所需期間保留您的資料。帳戶刪除後，我們會在 30 天內移除個人資料，除非法律要求保留較長期間。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">8. 未成年保護</h2>
            <p>本平台不適用於 13 歲以下兒童。若發現未成年註冊，我們會立即刪除帳戶。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">9. 國際傳輸</h2>
            <p>您的資料可能在香港、美國等地區處理。我們遵守 GDPR 與香港《個人資料（私隱）條例》。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">10. 政策變更</h2>
            <p>我們可能不定期更新本政策。重大變更會以電郵或站內通知方式告知。繼續使用即表示接受更新後的政策。</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">11. 聯繫我們</h2>
            <p>如對本政策有疑問，請聯繫：contact@aihub.example</p>
          </div>
        </section>
      </div>
    </div>
  )
}
