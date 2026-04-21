-- ================================================================
-- AIHub 社群 — Supabase Database Schema
-- 請在 Supabase Dashboard → SQL Editor 執行此文件
-- ================================================================

-- 1. profiles 表 (擴展 auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text,
  bio text,
  avatar_color text default '#6366f1',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- 自動建立 profile (on new user signup)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. projects 表
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text not null,
  demo_url text not null,
  screenshot_url text,
  source_url text,
  category text not null default '其他',
  platform text default '其他',
  tags text[] default '{}',
  vote_count integer default 0,
  comment_count integer default 0,
  status text default 'published' check (status in ('published', 'pending', 'rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.projects enable row level security;

create policy "Published projects are viewable by everyone"
  on public.projects for select using (status = 'published');

create policy "Users can insert their own projects"
  on public.projects for insert with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on public.projects for update using (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on public.projects for delete using (auth.uid() = user_id);

-- index for sorting
create index if not exists projects_created_at_idx on public.projects(created_at desc);
create index if not exists projects_vote_count_idx on public.projects(vote_count desc);
create index if not exists projects_category_idx on public.projects(category);
create index if not exists projects_platform_idx on public.projects(platform);


-- 3. votes 表
create table if not exists public.votes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, project_id)
);

alter table public.votes enable row level security;

create policy "Votes are viewable by everyone"
  on public.votes for select using (true);

create policy "Authenticated users can vote"
  on public.votes for insert with check (auth.uid() = user_id);

create policy "Users can remove their own votes"
  on public.votes for delete using (auth.uid() = user_id);

-- Auto-update vote_count on projects
create or replace function public.update_vote_count()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'INSERT' then
    update public.projects set vote_count = vote_count + 1 where id = NEW.project_id;
  elsif TG_OP = 'DELETE' then
    update public.projects set vote_count = vote_count - 1 where id = OLD.project_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_vote_change on public.votes;
create trigger on_vote_change
  after insert or delete on public.votes
  for each row execute procedure public.update_vote_count();


-- 4. comments 表
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  content text not null check (char_length(content) >= 1 and char_length(content) <= 1000),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.comments enable row level security;

create policy "Comments are viewable by everyone"
  on public.comments for select using (true);

create policy "Authenticated users can comment"
  on public.comments for insert with check (auth.uid() = user_id);

create policy "Users can update their own comments"
  on public.comments for update using (auth.uid() = user_id);

create policy "Users can delete their own comments"
  on public.comments for delete using (auth.uid() = user_id);

-- Auto-update comment_count on projects
create or replace function public.update_comment_count()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'INSERT' then
    update public.projects set comment_count = comment_count + 1 where id = NEW.project_id;
  elsif TG_OP = 'DELETE' then
    update public.projects set comment_count = comment_count - 1 where id = OLD.project_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_comment_change on public.comments;
create trigger on_comment_change
  after insert or delete on public.comments
  for each row execute procedure public.update_comment_count();

-- indexes
create index if not exists comments_project_id_idx on public.comments(project_id, created_at desc);


-- 5. Realtime (optional: enable for live updates)
-- alter publication supabase_realtime add table public.projects;
-- alter publication supabase_realtime add table public.votes;
-- alter publication supabase_realtime add table public.comments;
