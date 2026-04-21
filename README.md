# AIHub — AI 作品社群 / AI Project Sharing Platform

> 分享你用 AI 整嘅作品 — 一個畀創作者展示、交易同交流 AI 生成項目嘅平台
>
> A community & marketplace for builders to share, sell, and discover AI-generated projects.

---

## Features

- **作品展示 Gallery** — 上傳截圖、demo link、分類同標籤，即時展示你嘅 AI 作品
- **社群互動 Community** — 投票、評論、關注創作者，發掘熱門項目
- **付費銷售 Monetization** — Stripe 整合，支援一次性購買同訂閱（平台抽成 10%）
- **多平台標籤 Platform Tags** — Bolt.new / Vercel v0 / Lovable / Replit Agent / Claude 等 AI 工具分類
- **創作者 Dashboard** — 銷售數據、收益圖表、payout 管理
- **多語言 i18n** — 繁體中文 / English / 简体中文（next-intl）
- **RLS 行級安全** — Supabase Row-Level Security 保護每筆資料
- **SEO 友善** — Server Components + 自動 OG image + sitemap

---

## Tech Stack

| 層次 Layer    | 技術 Tech         | 說明 Notes                                      |
| ------------- | ----------------- | ----------------------------------------------- |
| Framework     | Next.js 14        | App Router · Server Components · RSC streaming  |
| Language      | TypeScript 5      | Strict mode                                     |
| Styling       | Tailwind CSS 3    | 自定義 primary palette · `tailwind-merge` · CVA |
| UI Primitives | Radix UI          | Dialog / Dropdown / Select / Tabs / Toast       |
| Icons         | lucide-react      | Tree-shakable SVG icon set                      |
| Database      | Supabase Postgres | RLS · triggers · full-text search               |
| Auth          | Supabase Auth     | Email · Google OAuth · GitHub OAuth             |
| Storage       | Supabase Storage  | `tools` bucket · signed URLs                    |
| Payments      | Stripe            | Checkout · Subscriptions · Webhooks             |
| Forms         | react-hook-form   | + Zod schema validation                         |
| State         | Zustand           | Lightweight client store                        |
| i18n          | next-intl         | zh-TW · en · zh-CN                              |
| Charts        | Recharts          | Creator dashboard analytics                     |
| Deployment    | Vercel            | Edge runtime · auto CI/CD                       |

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo-url>
cd aistore
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Fill in Supabase + Stripe credentials (see table below)
```

### 3. Set up Supabase

1. Create a project at [app.supabase.com](https://app.supabase.com)
2. In **SQL Editor**, run `supabase/migrations/001_initial_schema.sql`
3. (Optional) Seed demo data: edit `supabase/seed_demo.sql` to swap in your user id, then run it
4. Under **Auth → Providers**, enable Google and GitHub
5. Under **Storage**, create a public bucket named `tools`

### 4. Set up Stripe

1. Create an account at [dashboard.stripe.com](https://dashboard.stripe.com)
2. Copy your API keys from **Developers → API keys**
3. Local webhook testing:
   ```bash
   st