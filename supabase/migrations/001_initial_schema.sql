-- ============================================================
-- AIStore — 初始數據庫 Schema
-- 在 Supabase SQL Editor 中執行此文件
-- ============================================================

-- 啟用擴展
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- 全文搜尋優化

-- ────────────────────────────────────────────────────────────
-- ENUM 類型
-- ────────────────────────────────────────────────────────────
create type user_role      as enum ('buyer', 'creator', 'admin');
create type tool_type      as enum ('webapp', 'download');
create type tool_status    as enum ('draft', 'active', 'suspended', 'pending_review');
create type price_model    as enum ('one_time', 'subscription', 'per_use', 'free');
create type payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');
create type payout_status  as enum ('pending', 'processing', 'completed', 'failed');

-- ────────────────────────────────────────────────────────────
-- PROFILES（用戶資料，延伸 auth.users）
-- ────────────────────────────────────────────────────────────
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  username        text unique not null,
  display_name    text,
  avatar_url      text,
  bio             text,
  website         text,
  role            user_role not null default 'buyer',
  -- 創作者專用
  stripe_account_id      text,            -- Stripe Connect 帳戶 ID
  payout_enabled         boolean default false,
  total_earnings         numeric(10,2) default 0,
  available_balance      numeric(10,2) default 0,
  -- 統計
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- 每次更新自動刷新 updated_at
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at();

-- ────────────────────────────────────────────────────────────
-- CATEGORIES（工具分類）
-- ────────────────────────────────────────────────────────────
create table public.categories (
  id          serial primary key,
  slug        text unique not null,
  name_zh_tw  text not null,  -- 繁體中文
  name_en     text not null,  -- English
  name_zh_cn  text not null,  -- 简体中文
  icon        text,
  sort_order  int default 0,
  tool_count  int default 0
);

insert into public.categories (slug, name_zh_tw, name_en, name_zh_cn, icon, sort_order) values
  ('writing',    '寫作輔助',   'Writing',         '写作辅助',   '✍️', 1),
  ('image',      '圖像生成',   'Image Generation','图像生成',   '🎨', 2),
  ('data',       '數據分析',   'Data Analysis',   '数据分析',   '📊', 3),
  ('productivity','工作效率',  'Productivity',    '工作效率',   '💼', 4),
  ('video',      '影片製作',   'Video',           '视频制作',   '🎬', 5),
  ('chatbot',    '聊天機器人', 'Chatbot',         '聊天机器人', '🤖', 6),
  ('audio',      '語音處理',   'Audio',           '语音处理',   '🔊', 7),
  ('marketing',  '電郵行銷',   'Email Marketing', '邮件营销',   '📧', 8);

-- ────────────────────────────────────────────────────────────
-- TOOLS（AI 工具）
-- ────────────────────────────────────────────────────────────
create table public.tools (
  id              uuid primary key default uuid_generate_v4(),
  creator_id      uuid not null references profiles(id) on delete cascade,
  category_id     int references categories(id),

  -- 多語言內容
  title           text not null,
  slug            text unique not null,
  description_short  text,          -- 卡片顯示（80字以內）
  description_long   text,          -- 詳細介紹

  -- 工具設定
  tool_type       tool_type not null default 'webapp',
  app_url         text,             -- 網頁版：嵌入 URL
  download_url    text,             -- 下載版：儲存路徑（Supabase Storage）
  file_size_mb    numeric(6,2),

  -- 定價
  price_model     price_model not null default 'one_time',
  price_amount    numeric(8,2) default 0,      -- 一次性或月費
  price_yearly    numeric(8,2),                -- 年費（選填）
  price_per_use   numeric(6,2),                -- 按次費用（選填）

  -- 媒體
  thumbnail_url   text,
  screenshots     text[] default '{}',         -- 截圖 URL 陣列
  demo_video_url  text,
  tags            text[] default '{}',

  -- 統計
  status          tool_status default 'draft',
  rating_avg      numeric(3,2) default 0,
  rating_count    int default 0,
  total_sales     int default 0,
  total_revenue   numeric(10,2) default 0,
  view_count      int default 0,

  -- 時間
  published_at    timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create trigger tools_updated_at
  before update on tools
  for each row execute function update_updated_at();

-- 搜尋索引
create index tools_search_idx on tools using gin(
  to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description_short,'') || ' ' || array_to_string(tags,' '))
);
create index tools_creator_idx  on tools(creator_id);
create index tools_category_idx on tools(category_id);
create index tools_status_idx   on tools(status);

-- ────────────────────────────────────────────────────────────
-- PURCHASES（購買記錄）
-- ────────────────────────────────────────────────────────────
create table public.purchases (
  id                  uuid primary key default uuid_generate_v4(),
  buyer_id            uuid not null references profiles(id),
  tool_id             uuid not null references tools(id),
  price_paid          numeric(8,2) not null,
  platform_fee        numeric(8,2) not null,   -- 平台10%
  creator_revenue     numeric(8,2) not null,   -- 創作者90%
  payment_status      payment_status default 'pending',
  stripe_payment_id   text unique,
  stripe_session_id   text,
  refunded_at         timestamptz,
  created_at          timestamptz default now(),
  unique(buyer_id, tool_id)  -- 防止重複購買
);

create index purchases_buyer_idx on purchases(buyer_id);
create index purchases_tool_idx  on purchases(tool_id);

-- ────────────────────────────────────────────────────────────
-- SUBSCRIPTIONS（訂閱）
-- ────────────────────────────────────────────────────────────
create table public.subscriptions (
  id                      uuid primary key default uuid_generate_v4(),
  buyer_id                uuid not null references profiles(id),
  tool_id                 uuid not null references tools(id),
  stripe_subscription_id  text unique not null,
  stripe_customer_id      text,
  status                  text not null,        -- active, canceled, past_due
  plan_type               text not null,        -- monthly, yearly
  current_period_start    timestamptz,
  current_period_end      timestamptz,
  canceled_at             timestamptz,
  created_at              timestamptz default now(),
  updated_at              timestamptz default now()
);

create trigger subscriptions_updated_at
  before update on subscriptions
  for each row execute function update_updated_at();

-- ────────────────────────────────────────────────────────────
-- REVIEWS（評論）
-- ────────────────────────────────────────────────────────────
create table public.reviews (
  id          uuid primary key default uuid_generate_v4(),
  buyer_id    uuid not null references profiles(id) on delete cascade,
  tool_id     uuid not null references tools(id) on delete cascade,
  rating      smallint not null check(rating between 1 and 5),
  comment     text,
  helpful_count  int default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  unique(buyer_id, tool_id)  -- 每人只能評論一次
);

create trigger reviews_updated_at
  before update on reviews
  for each row execute function update_updated_at();

-- 更新工具平均評分的觸發器
create or replace function update_tool_rating()
returns trigger as $$
begin
  update tools set
    rating_avg   = (select round(avg(rating)::numeric, 2) from reviews where tool_id = coalesce(new.tool_id, old.tool_id) and rating is not null),
    rating_count = (select count(*) from reviews where tool_id = coalesce(new.tool_id, old.tool_id))
  where id = coalesce(new.tool_id, old.tool_id);

  -- 低分預警：評分低於 2.5 自動暫停
  update tools set status = 'suspended'
  where id = coalesce(new.tool_id, old.tool_id)
    and rating_count >= 10
    and rating_avg < 2.5
    and status = 'active';

  return coalesce(new, old);
end;
$$ language plpgsql;

create trigger reviews_update_rating
  after insert or update or delete on reviews
  for each row execute function update_tool_rating();

-- ────────────────────────────────────────────────────────────
-- REPORTS（舉報）
-- ────────────────────────────────────────────────────────────
create table public.reports (
  id          uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references profiles(id),
  tool_id     uuid not null references tools(id),
  reason      text not null,
  description text,
  status      text default 'pending',  -- pending, reviewed, dismissed
  created_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- PAYOUTS（創作者提款記錄）
-- ────────────────────────────────────────────────────────────
create table public.payouts (
  id                  uuid primary key default uuid_generate_v4(),
  creator_id          uuid not null references profiles(id),
  amount              numeric(10,2) not null,
  stripe_transfer_id  text,
  status              payout_status default 'pending',
  note                text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create trigger payouts_updated_at
  before update on payouts
  for each row execute function update_updated_at();

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY（數據訪問控制）
-- ────────────────────────────────────────────────────────────

-- Profiles
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);
create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- Tools
alter table tools enable row level security;
create policy "Active tools are viewable by everyone"
  on tools for select using (status = 'active' or creator_id = auth.uid());
create policy "Creators can insert their own tools"
  on tools for insert with check (creator_id = auth.uid());
create policy "Creators can update their own tools"
  on tools for update using (creator_id = auth.uid());

-- Purchases
alter table purchases enable row level security;
create policy "Buyers can view their own purchases"
  on purchases for select using (buyer_id = auth.uid());
create policy "System can insert purchases"
  on purchases for insert with check (buyer_id = auth.uid());

-- Reviews
alter table reviews enable row level security;
create policy "Reviews are public"
  on reviews for select using (true);
create policy "Buyers can create reviews for purchased tools"
  on reviews for insert with check (
    buyer_id = auth.uid() and
    exists (select 1 from purchases where buyer_id = auth.uid() and tool_id = reviews.tool_id and payment_status = 'succeeded')
  );
create policy "Users can update their own reviews"
  on reviews for update using (buyer_id = auth.uid());

-- Subscriptions
alter table subscriptions enable row level security;
create policy "Users can view their own subscriptions"
  on subscriptions for select using (buyer_id = auth.uid());

-- Payouts
alter table payouts enable row level security;
create policy "Creators can view their own payouts"
  on payouts for select using (creator_id = auth.uid());

-- ────────────────────────────────────────────────────────────
-- FUNCTIONS（常用查詢函數）
-- ────────────────────────────────────────────────────────────

-- 全文搜尋工具
create or replace function search_tools(
  search_query text,
  category_filter text default null,
  tool_type_filter tool_type default null,
  price_model_filter price_model default null,
  min_price numeric default null,
  max_price numeric default null,
  min_rating numeric default null,
  sort_by text default 'popular',
  page_num int default 1,
  page_size int default 12
)
returns table(
  id uuid, title text, slug text, description_short text,
  tool_type tool_type, price_model price_model, price_amount numeric,
  thumbnail_url text, rating_avg numeric, rating_count int,
  total_sales int, tags text[], creator_username text,
  category_slug text, total_count bigint
)
language plpgsql as $$
begin
  return query
  with filtered as (
    select t.*, p.username as creator_username, c.slug as category_slug,
           count(*) over() as total_count
    from tools t
    join profiles p on p.id = t.creator_id
    left join categories c on c.id = t.category_id
    where t.status = 'active'
      and (search_query is null or search_query = '' or
           to_tsvector('simple', coalesce(t.title,'') || ' ' || coalesce(t.description_short,'') || ' ' || array_to_string(t.tags,' '))
           @@ plainto_tsquery('simple', search_query))
      and (category_filter is null or c.slug = category_filter)
      and (tool_type_filter is null or t.tool_type = tool_type_filter)
      and (price_model_filter is null or t.price_model = price_model_filter)
      and (min_price is null or t.price_amount >= min_price)
      and (max_price is null or t.price_amount <= max_price)
      and (min_rating is null or t.rating_avg >= min_rating)
  )
  select f.id, f.title, f.slug, f.description_short, f.tool_type,
         f.price_model, f.price_amount, f.thumbnail_url, f.rating_avg,
         f.rating_count, f.total_sales, f.tags, f.creator_username,
         f.category_slug, f.total_count
  from filtered f
  order by case sort_by
    when 'popular' then f.total_sales
    when 'rating'  then f.rating_avg::int * 1000 + f.rating_count
    when 'newest'  then extract(epoch from f.published_at)::int
    when 'price_asc'  then f.price_amount::int
    when 'price_desc' then -f.price_amount::int
    else f.total_sales
  end desc nulls last
  limit page_size offset (page_num - 1) * page_size;
end;
$$;

-- 檢查用戶是否購買了某工具
create or replace function has_purchased(p_buyer_id uuid, p_tool_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from purchases
    where buyer_id = p_buyer_id and tool_id = p_tool_id and payment_status = 'succeeded'
    union
    select 1 from subscriptions
    where buyer_id = p_buyer_id and tool_id = p_tool_id and status = 'active'
  );
$$;

-- 創作者儀表板統計
create or replace function get_creator_stats(p_creator_id uuid)
returns json language plpgsql security definer as $$
declare v_result json;
begin
  select json_build_object(
    'total_revenue',     coalesce(sum(cr.creator_revenue), 0),
    'total_sales',       count(cr.id),
    'active_tools',      (select count(*) from tools where creator_id = p_creator_id and status = 'active'),
    'avg_rating',        coalesce(round(avg(r.rating)::numeric, 2), 0),
    'available_balance', p.available_balance
  ) into v_result
  from profiles p
  left join tools t on t.creator_id = p.id
  left join purchases cr on cr.tool_id = t.id and cr.payment_status = 'succeeded'
  left join reviews r on r.tool_id = t.id
  where p.id = p_creator_id
  group by p.available_balance;
  return v_result;
end;
$$;
