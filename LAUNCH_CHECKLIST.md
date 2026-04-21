# AIHub Launch Checklist / 上線前檢查清單

Target launch date: _____________________
Owner: _____________________

---

## 1. Pre-launch / 上線前準備

### Legal & Compliance / 法律與合規
- [ ] Privacy Policy reviewed by legal counsel / 私隱政策已由法律顧問審閱
- [ ] Terms of Service reviewed by legal counsel / 服務條款已由法律顧問審閱
- [ ] Refund policy clearly displayed on checkout / 退款政策於結帳頁清楚顯示
- [ ] DMCA takedown contact (copyright@aihub.community) set up / DMCA 聯絡信箱已啟用
- [ ] Business entity registered in Hong Kong / 香港公司登記完成
- [ ] BR (Business Registration) certificate renewed / 商業登記證已更新

### Payments / 金流
- [ ] Stripe account activated (not just test mode) / Stripe 正式帳號已啟用
- [ ] Stripe Connect (Standard) onboarding flow tested end-to-end / Stripe Connect 入駐流程已端對端測試
- [ ] Platform 10% application_fee_amount verified on test charges / 平台 10% 抽成已於測試金流驗證
- [ ] Webhook endpoint verified with Stripe CLI / Webhook 端點已以 Stripe CLI 驗證
- [ ] Payout schedule configured for creators / 創作者撥款頻率已設定
- [ ] Tax settings reviewed (Stripe Tax if applicable) / 稅務設定已審閱

### Content & Seed Data / 內容與種子資料
- [ ] At least 10 real seed products uploaded / 至少 10 件真實種子商品已上架
- [ ] Seed creators have verified Stripe accounts / 種子創作者 Stripe 帳號已驗證
- [ ] Hero/featured content curated / 首頁精選內容已挑選
- [ ] At least 3 test purchases completed with real card and refunded / 已完成 3 筆真卡測試購買並退款
- [ ] Download delivery flow tested for each product type / 各類商品下載流程均已測試

### Domain & Branding / 網域與品牌
- [ ] Primary domain (aihub.community) purchased & WHOIS privacy on / 主網域已購買並啟用 WHOIS 隱私
- [ ] Defensive domains (.com, .io, typos) considered / 防禦型網域已評估
- [ ] Logo, favicon, OG images finalized / Logo、Favicon、OG 圖已定稿
- [ ] Brand guideline doc stored / 品牌規範文件已存檔

---

## 2. Technical / 技術

### Infrastructure / 基礎建設
- [ ] All environment variables set on Vercel (production) / 所有環境變數已於 Vercel 正式環境設定
- [ ] NEXT_PUBLIC_SUPABASE_URL / ANON_KEY / SERVICE_ROLE_KEY verified / Supabase 金鑰已驗證
- [ ] STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET in production vars / Stripe 金鑰已放入正式環境
- [ ] OAuth redirect URLs updated for production domain / OAuth 回調網址已指向正式網域
- [ ] `next build` passes with zero errors locally / 本地 next build 無錯誤
- [ ] TypeScript strict mode clean / TypeScript strict 無錯誤
- [ ] ESLint / prettier clean / Lint 通過

### Database / 資料庫
- [ ] Supabase daily backup enabled / Supabase 每日備份已啟用
- [ ] Point-in-time recovery (PITR) enabled if paid plan / PITR 已啟用（付費方案）
- [ ] All RLS policies audited / 所有 RLS 政策已審核
- [ ] DB indexes created for slow queries / 慢查詢已建立索引
- [ ] Migration scripts idempotent / migration 腳本具冪等性

### Monitoring & Observability / 監控
- [ ] Sentry project created & DSN deployed / Sentry 已建立並部署 DSN
- [ ] Sentry source maps uploaded on build / Source map 已上傳
- [ ] Vercel Analytics enabled / Vercel Analytics 已啟用
- [ ] Uptime monitoring (BetterStack / UptimeRobot) on / 可用性監控已設定
- [ ] Alert channel configured (Slack / email) / 告警頻道已設定
- [ ] Rate limiting configured on critical endpoints / 關鍵 API 已加上速率限制

### Security / 資安
- [ ] CSP headers configured / CSP 標頭已設定
- [ ] `.env` files not committed / 環境變數檔未入版控
- [ ] Dependency vulnerability scan (`npm audit`) clean / 依賴安全掃描通過
- [ ] GitHub branch protection on main / main 分支受保護
- [ ] 2FA enabled for all team members on Vercel, Supabase, Stripe, GitHub / 團隊成員已啟用 2FA

---

## 3. Marketing / 行銷

- [ ] DNS records pointing to Vercel & verified / DNS 指向 Vercel 並已驗證
- [ ] SSL certificate auto-renew confirmed / SSL 自動續約已確認
- [ ] SEO: sitemap.xml accessible / SEO：sitemap 可存取
- [ ] SEO: robots.txt configured / robots.txt 已設定
- [ ] Social handles claimed: Twitter/X, LinkedIn, Threads, Instagram / 各平台帳號已佔用
- [ ] Launch tweet / thread drafted / 上線推文已草擬
- [ ] Product Hunt listing drafted with gallery assets / Product Hunt 上架稿與素材已備好
- [ ] Product Hunt hunter contacted / 已聯繫 Product Hunt hunter
- [ ] HackerNews "Show HN" post drafted / HN 貼文已草擬
- [ ] Transactional email templates designed (receipt, welcome, refund) / 交易信模板設計完成
- [ ] Marketing email list tool set up (e.g., Beehiiv / Buttondown) / 電子報工具已設定
- [ ] Landing page copy A/B alternates ready / 首頁文案備用版本已準備

---

## 4. Post-launch / 上線後

### First 24 hours / 首 24 小時
- [ ] Monitor Sentry every hour for new errors / 每小時檢查 Sentry
- [ ] Watch Stripe dashboard for payment anomalies / 密切觀察 Stripe 金流異常
- [ ] Verify first real purchase end-to-end / 親自驗證第一筆真實交易
- [ ] Respond to support emails within 2 hours / 客服信 2 小時內回覆

### First week / 首週
- [ ] Check Stripe dashboard daily (disputes, refund rate) / 每日查看 Stripe 後台
- [ ] Check Supabase DB size & query performance daily / 每日檢查資料庫效能
- [ ] Monitor Vercel usage vs plan limits / 監控 Vercel 用量
- [ ] Collect at least 5 user feedback interviews / 收集至少 5 份用戶回饋
- [ ] Review search queries with zero results / 檢視零結果搜尋
- [ ] Post launch retrospective doc / 撰寫上線回顧文件

### Ongoing / 持續
- [ ] Weekly review of refund rate (target <5%) / 每週檢視退款率
- [ ] Monthly review of top creators & featured rotation / 每月精選輪替
- [ ] Quarterly legal review of Terms & Privacy / 每季法律條款複審
- [ ] Monthly DB backup restore drill / 每月備份還原演練

---

Good luck with the launch! 加油！
