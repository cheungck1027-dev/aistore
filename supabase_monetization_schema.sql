-- ================================================================
-- AIHub 社群 — 變現擴展 (Monetization Extension)
-- 在 Supabase Dashboard → SQL Editor 執行此文件
-- (執行完 supabase_aihub_schema.sql 之後再執行)
-- ================================================================

-- ─── 1. 擴展 projects 表：加入定價同 slug ─────────────────────────

alter table public.projects
  add column if not exists slug text,
  add column if not exists price_cents integer default 0 check (price_cents >= 0),
  add column if not exists currency text default 'usd' check (currency in ('usd','hkd','twd','cny','eur')),
  add column if not exists premium_content text,     -- 付款後解鎖嘅內容 (source code、API key、長文、etc.)
  add column if not exists premium_url text,         -- 或者付款後嘅導向連結
  add column if not exists is_featured boolean default false,
  add column if not exists view_count integer default 0,
  add column if not exists purchase_count integer default 0;

-- Slug: 英數字 + 連字符，URL-safe
create unique index if not exists projects_slug_idx on public.projects(slug) where slug is not null;

-- 自動產生 slug: 基於 title + id 前 8 位
create or replace function public.set_project_slug()
returns trigger language plpgsql as $$
declare
  base_slug text;
  counter integer := 0;
  final_slug text;
begin
  if NEW.slug is null or NEW.slug = '' then
    -- 基本 slug：小寫、保留字母數字中文、其他變連字符
    base_slug := regexp_replace(lower(NEW.title), '[^a-z0-9\u4e00-\u9fff]+', '-', 'g');
    base_slug := regexp_replace(base_slug, '^-|-$', '', 'g');
    if length(base_slug) = 0 then base_slug := 'project'; end if;
    if length(base_slug) > 60 then base_slug := substring(base_slug from 1 for 60); end if;

    -- 加後綴避免重複
    final_slug := base_slug || '-' || substring(NEW.id::text from 1 for 8);
    NEW.slug := final_slug;
  end if;
  return NEW;
end;
$$;

drop trigger if exists set_project_slug_trigger on public.projects;
create trigger set_project_slug_trigger
  before insert on public.projects
  for each row execute procedure public.set_project_slug();

-- 為現有 projects 補 slug
update public.projects
set slug = regexp_replace(lower(title), '[^a-z0-9\u4e00-\u9fff]+', '-', 'g') || '-' || substring(id::text from 1 for 8)
where slug is null;


-- ─── 2. purchases 表：記錄付款 ─────────────────────────────────

create table if not exists public.purchases (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete set null,
  project_id uuid references public.projects(id) on delete cascade not null,
  amount_cents integer not null,
  currency text not null default 'usd',
  platform_fee_cents integer not null default 0,
  creator_earnings_cents integer not null default 0,
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  buyer_email text,
  status text default 'pending' check (status in ('pending','paid','refunded','failed')),
  created_at timestamptz default now(),
  paid_at timestamptz
);

alter table public.purchases enable row level security;

-- 用戶可以查自己嘅購買
create policy "Users see own purchases"
  on public.purchases for select using (auth.uid() = user_id);

-- 創作者可以查佢嘅作品被邊個買
create policy "Creators see their sales"
  on public.purchases for select using (
    exists (select 1 from public.projects p where p.id = purchases.project_id and p.user_id = auth.uid())
  );

-- 只有 service_role 可以寫入 (via webhook)
create policy "Service role inserts purchases"
  on public.purchases for insert with check (false);  -- 透過 service_role bypass

create index if not exists purchases_user_id_idx on public.purchases(user_id, created_at desc);
create index if not exists purchases_project_id_idx on public.purchases(project_id);

-- 自動增加 purchase_count
create or replace function public.update_purchase_count()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'INSERT' and NEW.status = 'paid' then
    update public.projects set purchase_count = purchase_count + 1 where id = NEW.project_id;
  elsif TG_OP = 'UPDATE' and OLD.status != 'paid' and NEW.status = 'paid' then
    update public.projects set purchase_count = purchase_count + 1 where id = NEW.project_id;
  elsif TG_OP = 'UPDATE' and OLD.status = 'paid' and NEW.status = 'refunded' then
    update public.projects set purchase_count = greatest(purchase_count - 1, 0) where id = NEW.project_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_purchase_change on public.purchases;
create trigger on_purchase_change
  after insert or update on public.purchases
  for each row execute procedure public.update_purchase_count();


-- ─── 3. has_purchased() helper ─────────────────────────────────

create or replace function public.has_purchased(project_uuid uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.purchases
    where project_id = project_uuid
      and user_id = auth.uid()
      and status = 'paid'
  );
$$;


-- ─── 4. 創作者統計 view ───────────────────────────────────────

create or replace view public.creator_stats as
select
  p.user_id,
  count(distinct p.id) as project_count,
  coalesce(sum(p.vote_count), 0)    as total_votes,
  coalesce(sum(p.view_count), 0)    as total_views,
  coalesce(sum(p.purchase_count), 0) as total_sales,
  coalesce(
    (select sum(creator_earnings_cents) from public.purchases pur
     where pur.project_id in (select id from public.projects where user_id = p.user_id)
       and pur.status = 'paid'), 0
  ) as total_earnings_cents
from public.projects p
group by p.user_id;

grant select on public.creator_stats to authenticated;


-- ─── 5. 搜尋 function (簡單 ILIKE) ───────────────────────────

create or replace function public.search_projects(search_query text, limit_count integer default 50)
returns setof public.projects language sql stable as $$
  select * from public.projects
  where status = 'published'
    and (
      title ilike '%' || search_query || '%'
      or description ilike '%' || search_query || '%'
      or category ilike '%' || search_query || '%'
      or platform ilike '%' || search_query || '%'
      or exists (select 1 from unnest(tags) as t where t ilike '%' || search_query || '%')
    )
  order by vote_count desc, created_at desc
  limit limit_count;
$$;

grant execute on function public.search_projects(text, integer) to anon, authenticated;

-- ─── 完成 ───────────────────────────────────────────────────
-- 執行完之後：
-- 1. 去 Storage 建立一個叫 "project-images" 嘅 bucket (public read)
-- 2. 去 Auth Providers 開 Google / GitHub OAuth
-- 3. 喺 .env.local 填 Stripe keys
