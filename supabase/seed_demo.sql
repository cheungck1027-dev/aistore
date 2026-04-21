-- ============================================================
-- AIHub — Demo Seed Data (15 AI Projects)
-- ============================================================
-- ⚠️ IMPORTANT: user_id swap required before running
--
-- The placeholder user_id below is '00000000-0000-0000-0000-000000000001'.
-- This MUST be replaced with a real auth.users.id from your Supabase project
-- BEFORE executing this file, otherwise the INSERTs will fail the FK check.
--
-- How to swap:
--   1) In Supabase SQL Editor, run:  select id, email from auth.users;
--   2) Copy your user id (e.g. 'a1b2c3d4-...').
--   3) Find & replace '00000000-0000-0000-0000-000000000001' in this file.
--   4) Run this file in the SQL Editor.
--
-- This seed assumes a `projects` table with the following columns:
--   id (uuid, default gen_random_uuid()), user_id (uuid, FK -> auth.users),
--   title (text), description (text), demo_url (text), screenshot_url (text),
--   category (text), platform (text), tags (text[]),
--   price_cents (int), currency (text), vote_count (int), status (text),
--   created_at (timestamptz default now())
--
-- If the table doesn't exist yet, uncomment the CREATE TABLE block below.
-- ============================================================

-- create table if not exists public.projects (
--   id             uuid primary key default gen_random_uuid(),
--   user_id        uuid not null references auth.users(id) on delete cascade,
--   title          text not null,
--   description    text,
--   demo_url       text,
--   screenshot_url text,
--   category       text,
--   platform       text,
--   tags           text[] default '{}',
--   price_cents    int default 0,
--   currency       text default 'usd',
--   vote_count     int default 0,
--   status         text default 'draft',
--   created_at     timestamptz default now()
-- );

insert into public.projects
  (user_id, title, description, demo_url, screenshot_url, category, platform, tags, price_cents, currency, vote_count, status)
values
  ('00000000-0000-0000-0000-000000000001',
   'AI Pomodoro 專注番茄鐘',
   '結合 AI 教練的番茄工作法應用，根據你的專注模式自動調整工時。每次休息會生成一段鼓勵語，幫你維持節奏。',
   'https://pomodoro-ai.vercel.app',
   'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200',
   '網頁應用', 'Vercel v0',
   ARRAY['productivity','pomodoro','focus','ai-coach'],
   0, 'usd', 142, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   '廣東話翻譯官 Cantonese Translator',
   '專為粵語使用者打造嘅雙向翻譯器，支援口語、書面語同俚語。內建語音朗讀同常用短語包。',
   'https://canto-translate.lovable.app',
   'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1200',
   'AI 工具', 'Lovable',
   ARRAY['translator','cantonese','language','zh-hk','tts'],
   500, 'usd', 87, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Code Review Bot',
   '上傳 PR diff，AI 會模擬資深工程師做 code review，標記 bug、風格問題同潛在效能瓶頸。支援 TypeScript、Python、Go。',
   'https://code-review-bot.vercel.app',
   'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200',
   'AI 工具', 'Claude',
   ARRAY['code-review','developer','github','ci','linter'],
   2900, 'usd', 198, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'AI Meme Generator 迷因製造機',
   '打幾個字就生成 meme 圖，AI 自動配對經典模板同字幕排版。有繁中、粵語同英文語氣選擇。',
   'https://meme-maker-ai.bolt.new',
   'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=1200',
   '小遊戲', 'Bolt.new',
   ARRAY['meme','fun','image-gen','social','viral'],
   0, 'usd', 176, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Resume AI 履歷優化助手',
   '貼上你嘅履歷，AI 會針對目標職位改寫、加 impact metric，並生成 ATS 友善版本。支援中英雙語輸出。',
   'https://resume-ai-boost.vercel.app',
   'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200',
   'AI 工具', 'Vercel v0',
   ARRAY['resume','career','job-search','ats','writing'],
   4900, 'usd', 112, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Meeting Notes Summarizer',
   '上傳會議錄音或逐字稿，AI 即時生成摘要、行動項目同決議清單。可匯出 Notion、Markdown 同 PDF。',
   'https://meet-notes-ai.lovable.app',
   'https://images.unsplash.com/photo-1552581234-26160f608093?w=1200',
   'AI 工具', 'Lovable',
   ARRAY['meetings','summary','productivity','transcription','notion'],
   1000, 'usd', 64, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'AI Interview Coach 面試教練',
   '用 AI 模擬真實面試情境，錄下你嘅回答並即時評估內容結構、語速同自信度。提供行業專屬題庫。',
   'https://interview-coach.bolt.new',
   'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200',
   '聊天機器人', 'Bolt.new',
   ARRAY['interview','career','coaching','voice','feedback'],
   2900, 'usd', 95, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Emoji Story Maker',
   '輸入幾個 emoji，AI 幫你編出完整故事。可揀風格：童話、懸疑、科幻或搞笑短劇。適合教小朋友創作。',
   'https://emoji-story.replit.app',
   'https://images.unsplash.com/photo-1533228876829-65c94e7b5025?w=1200',
   '小遊戲', 'Replit Agent',
   ARRAY['emoji','story','kids','creative-writing','fun'],
   0, 'usd', 53, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Recipe AI 智能食譜',
   '話俾 AI 知你雪櫃有乜，佢即刻生成三個可行食譜同步驟。支援素食、低碳水、高蛋白等飲食偏好。',
   'https://recipe-ai-fridge.vercel.app',
   'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1200',
   '網頁應用', 'Vercel v0',
   ARRAY['recipe','cooking','food','lifestyle','ai'],
   500, 'usd', 128, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Travel Itinerary AI 旅遊規劃師',
   '輸入城市、日數同預算，AI 生成每日行程表並附交通建議同餐廳推介。可一鍵匯出 Google Calendar。',
   'https://travel-plan-ai.lovable.app',
   'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200',
   '網頁應用', 'Lovable',
   ARRAY['travel','itinerary','planning','maps','calendar'],
   1000, 'usd', 164, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Dream Journal 夢境日記',
   '早上醒嚟打低你嘅夢，AI 會幫你做符號分析同情緒追蹤。時間一長，你會見到潛意識嘅模式圖譜。',
   'https://dream-journal.bolt.new',
   'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
   '其他', 'Bolt.new',
   ARRAY['journal','dreams','mental-health','analysis','wellness'],
   0, 'usd', 41, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'AI Music Mood 音樂情緒分析',
   '貼上 Spotify playlist link，AI 會分析歌單嘅情緒光譜，並推薦風格相近嘅 hidden gem 歌曲。',
   'https://music-mood-ai.vercel.app',
   'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200',
   '視覺設計', 'Vercel v0',
   ARRAY['music','spotify','mood','data-viz','discovery'],
   500, 'usd', 76, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Flashcard Generator',
   '上傳 PDF、筆記或網址，AI 自動抽取重點生成 Anki 格式嘅抽認卡。支援間隔重複演算法優化。',
   'https://flashcard-ai.replit.app',
   'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200',
   'AI 工具', 'Replit Agent',
   ARRAY['flashcards','study','anki','education','srs'],
   1000, 'usd', 103, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Personal Finance Chat 理財對話助手',
   '安全匯入銀行月結單 CSV，AI 做開支分類並答你理財問題。「我今個月食飯洗咗幾多？」即時回應。',
   'https://finance-chat-ai.lovable.app',
   'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200',
   '聊天機器人', 'Lovable',
   ARRAY['finance','budget','personal','analytics','chat'],
   4900, 'usd', 89, 'published'),

  ('00000000-0000-0000-0000-000000000001',
   'Plant Care AI 植物照顧管家',
   '影張相俾 AI，即時識別植物品種同健康狀況。設定提醒時間，自動通知你淋水、施肥同換盆。',
   'https://plant-care-ai.bolt.new',
   'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200',
   '其他', 'Bolt.new',
   ARRAY['plants','gardening','image-recognition','reminders','lifestyle'],
   500, 'usd', 57, 'published');

-- ============================================================
-- End of seed. Expected result: 15 rows inserted into public.projects
-- ============================================================
