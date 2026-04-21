# 🚀 AIHub — 部署指南

完整教學：由零 → 上線 → 收錢。預計總時間 **45–60 分鐘**。

---

## 📋 總覽

AIHub 依賴三個服務：

| 服務 | 用途 | 收費 |
|------|------|------|
| **Supabase** | Postgres 數據庫 + Auth + Storage | Free tier 500MB |
| **Stripe** | 付款處理 | 2.9% + HK$2.35 / 筆 |
| **Vercel** | Next.js hosting | Free tier 100GB bandwidth |

---

## ① Supabase 設定

### 1.1 建立項目

1. 去 <https://app.supabase.com> → **New Project**
2. 揀 region（Hong Kong / Singapore 最近）
3. 記低 database password

### 1.2 執行 SQL schema

去 Dashboard → **SQL Editor** → **New Query**，按順序執行：

1. `supabase_aihub_schema.sql`（核心：profiles / projects / votes / comments）
2. `supabase_monetization_schema.sql`（變現：slug / purchases / creator_stats）

### 1.3 開 Storage bucket

去 **Storage** → **New bucket**

- Name：`project-images`
- Public bucket：✅ **必須打開**（圖片要公開畀人睇）
- File size limit：5 MB

### 1.4 開 OAuth providers（選做）

去 **Authentication → Providers**，開：

- **Google**：到 Google Cloud Console 建立 OAuth client，設 redirect URI = `https://<你嘅 project>.supabase.co/auth/v1/callback`
- **GitHub**：到 GitHub Settings → Developer settings → OAuth Apps，設 callback URL 同上

### 1.5 獲取 API keys

去 **Settings → API**，複製：

- `Project URL` → 即將填入 `NEXT_PUBLIC_SUPABASE_URL`
- `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`（⚠️ 絕密！）

---

## ② Stripe 設定

### 2.1 建立帳戶

1. 去 <https://dashboard.stripe.com/register>
2. 揀 business country（香港 → HKD；台灣 → TWD；美國 → USD）
3. Activate account（要交身份證 + 銀行資料先可以收錢，測試用 test mode 就夠）

### 2.2 獲取 API keys

去 **Developers → API keys**：

- **Publishable key** (`pk_test_...` 或 `pk_live_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- **Secret key** (`sk_test_...` 或 `sk_live_...`) → `STRIPE_SECRET_KEY`（⚠️ 絕密）

### 2.3 設置 Webhook

部署好 Vercel 之後返嚟做呢步（要有 public URL）：

1. 去 **Developers → Webhooks → Add endpoint**
2. Endpoint URL：`https://YOUR-DOMAIN.vercel.app/api/webhooks/stripe`
3. 聽呢幾個事件：
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `checkout.session.async_payment_failed`
   - `charge.refunded`
4. 建立之後按 **Reveal signing secret**（`whsec_...`）→ `STRIPE_WEBHOOK_SECRET`

---

## ③ Vercel 部署

### 3.1 推 code 上 GitHub

```bash
cd aistore
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aihub.git
git push -u origin main
```

⚠️ 確認 `.env.local` **唔喺** git 入邊（`.gitignore` 已經處理）。

### 3.2 Import 去 Vercel

1. 去 <https://vercel.com/new>
2. 揀你個 GitHub repo
3. Framework preset：Next.js（自動偵測）
4. Root Directory：**`aistore`**（如果 repo 根目錄有其他文件夾）

### 3.3 填環境變量

喺 Vercel **Project Settings → Environment Variables**，加入：

| Key | Value | Environments |
|-----|-------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | Production, Preview |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_...` | All |
| `STRIPE_SECRET_KEY` | `sk_...` | Production, Preview |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Production, Preview |
| `PLATFORM_COMMISSION_RATE` | `0.10` | All |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.vercel.app` | Production |

### 3.4 Deploy

按 **Deploy**。大概 3–5 分鐘完成。完成之後 Vercel 畀你一個 URL 例如 `aihub.vercel.app`。

### 3.5 返去 Stripe 填 webhook URL

用呢個 URL 返 Stripe 補 §2.3 嘅 webhook 設置。

### 3.6 綁自己 domain（可選）

Vercel **Settings → Domains** → 加入 `aihub.yourdomain.com`，跟指示改 DNS A / CNAME record。

---

## ④ 部署後驗證 Checklist

打開 production URL，逐樣試：

- [ ] 首頁正常載入，見到 AIHub 社群 feed
- [ ] `/browse` 可以過濾 category / platform / price
- [ ] 右上角按 **登入** → Google / GitHub OAuth 回來有 session
- [ ] 點入某個 project 詳情頁 (`/tool/[slug]`)，見到 ✨ 購買或 🆓 免費
- [ ] 登入後去 `/creator` → Dashboard 見到自己項目 + sales
- [ ] `/creator/new` 可以上傳圖 + 填價錢 + 發布
- [ ] 用另一個 account 去試買：付款頁彈 Stripe Checkout → 用 test card `4242 4242 4242 4242` → 成功後解鎖 premium content
- [ ] 返 Stripe Dashboard，見到 `checkout.session.completed` webhook `200`
- [ ] 返 Supabase `purchases` table，見到 status=`paid`
- [ ] 返 creator account `/creator`，sales 有紀錄

---

## 🔐 安全 Checklist

**Keys 洩漏點算？**

| Key | 洩漏嚴重性 | 補救 |
|-----|-----------|------|
| `NEXT_PUBLIC_*` | ⚪ 本來就公開 | 無需處理 |
| `SUPABASE_SERVICE_ROLE_KEY` | 🔴 即刻洩漏晒 database | Supabase → Settings → API → **Reset service_role key** |
| `STRIPE_SECRET_KEY` | 🔴 攻擊者可以搞錢 | Stripe → API keys → **Roll key** |
| `STRIPE_WEBHOOK_SECRET` | 🟡 攻擊者可以偽造 webhook | Webhooks → endpoint → **Roll secret** |

**Rotate 之後記住：**

1. 去 Vercel Environment Variables 更新新 key
2. 觸發 **Redeploy**（舊 build 會用舊 key 直到 redeploy 完）

**其他安全建議：**

- ✅ `.env.local` 喺 `.gitignore`（已處理）
- ✅ Row Level Security 喺所有 table（`supabase_aihub_schema.sql` 已處理）
- ✅ `purchases` insert 只容許 service role（防 client 偽造已付款）
- ✅ Stripe webhook 驗證簽名（`constructWebhookEvent`）
- ⚠️ 定期 rotate keys（建議每 90 日）
- ⚠️ 開 Supabase **2FA** 保護 dashboard

---

## 💰 收錢設置

部署之後要正式收錢嘅話：

1. **Stripe 啟動 live mode** → Dashboard 右上角 toggle `Viewing test data` 關掉
2. 去 Developers → API keys → **Live mode keys**，用 `pk_live_...` / `sk_live_...` 更新 Vercel env
3. **重建 webhook**（live 同 test 係兩個唔同 endpoint）
4. 補 business info + bank account 比 Stripe payout

**⚠️ 注意 PLATFORM_COMMISSION_RATE**：預設 `0.10` = 平台抽 10%，創作者拎 90%。想改可以直接改 env。

---

## 🐛 Troubleshooting

**「Supabase query error: ...」**
→ 檢查 RLS policies，通常係 user 未登入但試存取 private data。

**「Webhook 200 but purchase 冇更新」**
→ Stripe session_id 冇 match。睇 `/api/checkout/route.ts` 有冇把 `stripe_session_id` 寫入 pending row。

**「Checkout 404 或 403」**
→ 檢查 `NEXT_PUBLIC_SITE_URL` 係咪用咗真 domain（而唔係 localhost）。

**「Image upload 失敗」**
→ Storage bucket `project-images` 要 **Public**，RLS policy 要容許 authenticated user 寫入自己 folder。

**「npm run build 行得好慢 / hang」**
→ 第一次要 download Next.js / swc binaries。保持聯網等 5–10 分鐘。之後有 cache 會快好多。

---

## 📞 支援

- Supabase docs: <https://supabase.com/docs>
- Stripe docs: <https://stripe.com/docs>
- Next.js docs: <https://nextjs.org/docs>
- Vercel docs: <https://vercel.com/docs>

祝部署順利！有問題可以 commit 之後開 issue 或者再問我。
