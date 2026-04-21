# 🚀 AIHub 部署指南（3 步上線）

呢份指南會帶你喺 ~20 分鐘內將個網站推上 Vercel。

---

## 步驟 1 — 將代碼 push 上 GitHub（5 分鐘）

### 1a. 開啟 PowerShell

喺 Windows 按 `Win + X` → 揀「Terminal」或「Windows PowerShell」。

### 1b. 進入 project 資料夾

複製下面呢段貼落 PowerShell：

```powershell
cd "C:\Users\User\Desktop\AI_SHARE\AIStore_NextJS_Project_v2\aistore"
```

### 1c. 確認有 Git 安裝

```powershell
git --version
```

- 如果見到 `git version x.x.x` → ✅ 繼續下一步
- 如果見到「找不到」錯誤 → 去 https://git-scm.com/download/win 下載安裝，預設選項一路 Next，裝完重開 PowerShell

### 1d. 初始化 git 同 commit

逐行貼落 PowerShell：

```powershell
git init -b main
git add .
git commit -m "Initial commit: AIHub platform"
```

### 1e. 喺 GitHub 上建立新 repo

1. 開啟 https://github.com/new （登入你嘅 GitHub 帳戶）
2. **Repository name**：`aihub` （或你鍾意嘅名）
3. **Public** 或 **Private** 都得（Vercel 兩樣都支援）
4. ⚠️ **唔好**剔「Add a README」、「gitignore」、「license」— 全部留空
5. 撳綠色 **Create repository**

建立完 GitHub 會顯示一段指令，長咁樣：

```
git remote add origin https://github.com/你嘅用戶名/aihub.git
git branch -M main
git push -u origin main
```

### 1f. 回到 PowerShell，貼上 GitHub 畀你嘅 3 行指令

第一次 push 會彈出 GitHub 登入視窗，跟指示授權就得。

✅ 成功後，refresh GitHub 頁面，你會見到所有檔案。

---

## 步驟 2 — 部署到 Vercel（8 分鐘）

### 2a. 註冊 Vercel（用 GitHub 一鍵登入）

1. 開啟 https://vercel.com/signup
2. 撳「**Continue with GitHub**」
3. 授權 Vercel 讀取你嘅 GitHub repo
4. 免費 Hobby 方案就夠用（揀 For personal use）

### 2b. Import 你嘅 GitHub repo

1. 登入後撳右上角「**Add New**」→ 「**Project**」
2. 喺「Import Git Repository」列表搵到 `aihub` → 撳「**Import**」

### 2c. 設定環境變數（⚠️ 好重要）

喺 import 頁面，展開「**Environment Variables**」區塊，貼入以下 4 個變數：

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://apgkphylboibzxcvbtve.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | （喺 `.env.local` 抄） |
| `SUPABASE_SERVICE_ROLE_KEY` | （喺 `.env.local` 抄） |
| `NEXT_PUBLIC_SITE_URL` | （暫時貼 `https://aihub.vercel.app`，部署後改返正確網址） |

💡 喺 PowerShell 執行 `notepad .env.local` 就可以抄。

### 2d. 撳「Deploy」

Vercel 會自動偵測到 Next.js，自動建構。等 ~2 分鐘。

🎉 完成！Vercel 會畀你一個網址，例如 `https://aihub-xxx.vercel.app`

---

## 步驟 3 — 將新網址加返落 Supabase 同 env（3 分鐘）

### 3a. 更新 Supabase 嘅 Redirect URL

1. 開啟 https://supabase.com/dashboard/project/apgkphylboibzxcvbtve/auth/url-configuration
2. 喺「**Redirect URLs**」加一行：
   ```
   https://你嘅新網址.vercel.app/auth/callback
   ```
3. 撳 Save

### 3b. 更新 Vercel 嘅 `NEXT_PUBLIC_SITE_URL`

1. Vercel Dashboard → 你個 project → **Settings** → **Environment Variables**
2. 搵到 `NEXT_PUBLIC_SITE_URL`，撳「Edit」
3. 改為 `https://你嘅新網址.vercel.app`
4. 撳 Save
5. 返去 **Deployments** → 撳最新嗰個 → 「**Redeploy**」

### 3c. 更新 GitHub OAuth App 嘅 Callback URL

1. 開啟 https://github.com/settings/developers
2. 揀番你之前整嘅 GitHub OAuth App
3. **Authorization callback URL** 改為：
   ```
   https://apgkphylboibzxcvbtve.supabase.co/auth/v1/callback
   ```
   （其實呢個早前已經設定好，呢步可跳過）

---

## ✅ 驗收清單

部署完之後試一試：

- [ ] 首頁載入 → https://你嘅網址.vercel.app
- [ ] 語言切換（繁中 / 简中 / EN）work
- [ ] 註冊 → 用 Google 或 GitHub 一鍵登入
- [ ] 提交作品測試 → /creator/new
- [ ] 瀏覽作品 → /browse 應該見到 15 個 demo 作品
- [ ] 隱私政策、服務條款頁面 work

---

## 🆘 搞唔掂？

**「git command not found」** → 裝 Git for Windows：https://git-scm.com/download/win

**「Push 失敗」** → GitHub 近年要用 Personal Access Token，參考：https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens

**「Vercel Build Failed」** → 睇 Build Logs 睇錯誤，通常係 env var 漏咗。返去 Settings → Environment Variables 檢查。

**「Supabase 連唔到」** → 確認 `NEXT_PUBLIC_SUPABASE_URL` 同 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 冇打錯。

---

## 🎨 上線之後想做嘅事

1. **自訂網域**（e.g. aihub.com）→ Vercel → Settings → Domains
2. **開 Stripe 收款**（跟 `LAUNCH_CHECKLIST.md` 嘅 Stripe 部分）
3. **宣傳**：Twitter / X、Product Hunt、小紅書、LINE 社群
