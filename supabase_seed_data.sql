-- ============================================================
-- AIHub 社群 — Seed Data (Sample Projects)
-- 先建立示範用戶 profile，再插入作品
-- ============================================================

-- 1. 建立示範用戶 (繞過 auth.users 外鍵限制，用 service role)
-- 注意：在 Supabase SQL Editor 以 postgres role 執行

-- 插入假 profile（用隨機 UUID，在 Supabase Studio 執行）
INSERT INTO public.profiles (id, username, bio, avatar_color, created_at, updated_at)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'AI 愛好者 Tom', '用 Bolt.new 整咗好多野！', '#6366f1', now() - interval '10 days', now()),
  ('00000000-0000-0000-0000-000000000002', 'Sarah 創作者', '熱愛用 Claude 寫程式', '#8b5cf6', now() - interval '8 days', now()),
  ('00000000-0000-0000-0000-000000000003', 'Kevin Dev', 'Vercel v0 玩家', '#10b981', now() - interval '6 days', now()),
  ('00000000-0000-0000-0000-000000000004', 'Luna AI', '喜歡整 AI 小遊戲', '#ec4899', now() - interval '5 days', now()),
  ('00000000-0000-0000-0000-000000000005', 'Coding Sam', 'Full-stack + AI = 🚀', '#f59e0b', now() - interval '3 days', now())
ON CONFLICT (id) DO NOTHING;

-- 2. 插入示範作品
INSERT INTO public.projects (
  id, user_id, title, description, demo_url, screenshot_url,
  category, platform, tags, vote_count, comment_count, status, created_at, updated_at
) VALUES

-- 作品 1：TodoList App
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000001',
  'AI 智能 Todo App',
  '用 Bolt.new 整嘅任務管理工具，支援 AI 自動分類任務優先級！只需 30 分鐘就完成。',
  'https://todo-ai-demo.vercel.app',
  null,
  '網頁應用',
  'Bolt.new',
  ARRAY['todo', 'productivity', 'AI分類'],
  24, 3, 'active',
  now() - interval '9 days', now()
),

-- 作品 2：小遊戲
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000004',
  '2048 AI 版本',
  '經典 2048 遊戲加入 AI 提示功能！當你唔知點行，AI 會建議最優步驟。用 Claude 生成邏輯。',
  'https://2048-ai-helper.netlify.app',
  null,
  '小遊戲',
  'Claude',
  ARRAY['game', '2048', 'AI提示'],
  31, 5, 'active',
  now() - interval '7 days', now()
),

-- 作品 3：AI 工具
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000002',
  '粵語文法檢查器',
  '幫你檢查粵語書面語文法嘅工具，支援繁體中文同粵文。用 ChatGPT API + Vercel v0 整成。',
  'https://cantonese-checker.vercel.app',
  null,
  'AI 工具',
  'Vercel v0',
  ARRAY['粵語', '文法', 'NLP'],
  18, 2, 'active',
  now() - interval '6 days', now()
),

-- 作品 4：聊天機器人
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000003',
  '香港交通查詢 Bot',
  '輸入起點終點，立即獲得 MTR + 巴士轉乘建議！整合即時交通 API，用 Replit Agent 完成。',
  'https://hk-transit-bot.replit.app',
  null,
  '聊天機器人',
  'Replit Agent',
  ARRAY['香港', '交通', 'chatbot', 'MTR'],
  42, 8, 'active',
  now() - interval '5 days', now()
),

-- 作品 5：視覺設計
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000005',
  '個人作品集生成器',
  '填入你嘅資料，AI 自動幫你生成漂亮嘅個人作品集網站！支援多種主題。用 Lovable 製作。',
  'https://portfolio-gen-ai.lovable.app',
  null,
  '視覺設計',
  'Lovable',
  ARRAY['portfolio', '作品集', '設計'],
  27, 4, 'active',
  now() - interval '4 days', now()
),

-- 作品 6：網頁應用
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000001',
  '記帳 + AI 分析',
  '記錄每日支出，AI 自動分析你嘅消費習慣並提供節省建議。用 Bolt.new + Claude API 整成。',
  'https://ai-budget-tracker.vercel.app',
  null,
  '網頁應用',
  'Bolt.new',
  ARRAY['記帳', '理財', 'AI分析'],
  15, 2, 'active',
  now() - interval '3 days', now()
),

-- 作品 7：AI 工具
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000002',
  '履歷優化工具',
  '貼上你的履歷，AI 幫你改善用詞、突出成就、針對職位優化！面試成功率大提升。',
  'https://cv-optimizer-ai.vercel.app',
  null,
  'AI 工具',
  'Vercel v0',
  ARRAY['履歷', 'CV', '求職'],
  38, 6, 'active',
  now() - interval '2 days', now()
),

-- 作品 8：小遊戲
(
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000004',
  '廣東話 Wordle',
  '每日一個廣東話單字猜謎遊戲！支援粵拼輸入，每天挑戰新詞彙，練習廣東話拼音。',
  'https://cantonese-wordle.netlify.app',
  null,
  '小遊戲',
  'Claude',
  ARRAY['Wordle', '廣東話', '粵拼', 'game'],
  55, 12, 'active',
  now() - interval '1 day', now()
)

ON CONFLICT DO NOTHING;
