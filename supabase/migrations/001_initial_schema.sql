-- ============================================================================
-- AQUAPIXEL — Supabase PostgreSQL Schema, RLS Policies & Seed Data (12 Themes)
-- Pricing: Rp 10.000 / tema satuan | Rp 30.000 / Full Akses PRO
-- Payment: DANA & GoPay (085795699233 a.n. Rizqi Maulana Abdul Aziz)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles table (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  is_pro boolean not null default false,
  pro_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Themes catalog table
create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,
  description text not null,
  price integer not null default 10000,
  is_pro_only boolean not null default false,
  is_free boolean not null default false,
  thumbnail_url text not null,
  storage_file_path text not null,
  created_at timestamptz not null default now()
);

-- 3. Transactions table (Single theme Rp 10.000 & Full PRO Rp 30.000)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_id text not null unique,
  type text not null check (type in ('single', 'subscription')),
  theme_id uuid references public.themes (id) on delete set null,
  amount integer not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  snap_token text,
  payment_method text check (payment_method in ('dana', 'gopay') or payment_method is null),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_id on public.transactions (user_id);
create index if not exists idx_transactions_order_id on public.transactions (order_id);
create index if not exists idx_transactions_user_theme_paid
  on public.transactions (user_id, theme_id)
  where status = 'paid';

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.themes enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Themes are publicly readable" on public.themes;
create policy "Themes are publicly readable"
  on public.themes for select
  using (true);

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

-- Private Storage Bucket
insert into storage.buckets (id, name, public)
values ('wallpapers', 'wallpapers', false)
on conflict (id) do nothing;

-- ============================================================================
-- Seed 12 AQUAPIXEL Themes (Rp 10.000 satuan, 1 tema gratis)
-- ============================================================================
insert into public.themes (id, title, slug, category, description, price, is_pro_only, is_free, thumbnail_url, storage_file_path)
values
  ('11111111-1111-4111-8111-111111111101', 'Midnight Ocean', 'midnight-ocean', 'Malam & Misteri', 'Laut dalam bioluminesensi dengan ubur-ubur neon bercahaya, ikan lentera, plankton bintang, dan kepiting dasar laut.', 10000, true, false, '/thumbnails/midnight-ocean.png', 'wallpapers/midnight-ocean-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111102', 'Golden Reef', 'golden-reef', 'Akuarium', 'Terumbu karang tropis cerah penuh ikan badut, ikan bidadari belang, penyu kecil, kerang mutiara, dan bintang laut.', 10000, false, false, '/thumbnails/golden-reef.png', 'wallpapers/golden-reef-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111103', 'Neo Tokyo Aquarium', 'neo-tokyo-aquarium', 'Cyber & Sci-Fi', 'Akuarium futuristik cyberpunk Tokyo dengan lampu neon ungu-cyan, hologram ikan, kuda laut siber, dan kilau digital.', 10000, true, false, '/thumbnails/neo-tokyo-aquarium.png', 'wallpapers/neo-tokyo-aquarium-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111104', 'Cozy Koi Pond', 'cozy-koi-pond', 'Alam & Kolam', 'Kolam koi Jepang yang damai dengan ikan koi kohaku, kelopak sakura berguguran, teratai mekar, dan lentera kayu hangat.', 10000, false, false, '/thumbnails/cozy-koi-pond.png', 'wallpapers/cozy-koi-pond-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111105', 'Submarine View', 'submarine-view', 'Fantasi', 'Pemandangan bawah laut dari jendela kapal selam vintage dengan sapuan sonar, ikan pari manta, kuda laut, dan hutan kelp.', 10000, true, false, '/thumbnails/submarine-view.png', 'wallpapers/submarine-view-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111106', 'Sunken Ship', 'sunken-ship', 'Malam & Misteri', 'Bangkai kapal bajak laut kuno dengan peti harta karun berkilau, kawanan ikan perak, hiu siluet, dan kepiting kecil.', 0, false, true, '/thumbnails/sunken-ship.png', 'wallpapers/sunken-ship-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111107', 'Aurora Arctic Sea', 'aurora-arctic', 'Alam & Kolam', 'Perairan kutub magis dengan pita cahaya Aurora Borealis menari di permukaan, gunung es kristal, dan ikan es berkilauan.', 10000, true, false, '/thumbnails/aurora-arctic.png', 'wallpapers/aurora-arctic-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111108', 'Sakura Moon Bay', 'sakura-moon-bay', 'Malam & Misteri', 'Teluk malam purnama dengan bulan sabit besar, lentera langit melayang, kelopak sakura, dan ikan mas bercahaya lembut.', 10000, false, false, '/thumbnails/sakura-moon-bay.png', 'wallpapers/sakura-moon-bay-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111109', 'Atlantis Ruins', 'atlantis-ruins', 'Fantasi', 'Reruntuhan kota kuno Atlantis dengan pilar marmer, obelisk kristal bercahaya cyan, kuda laut emas, dan penyu penjaga.', 10000, true, false, '/thumbnails/atlantis-ruins.png', 'wallpapers/atlantis-ruins-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111110', 'Retro Vaporwave Tank', 'vaporwave-tank', 'Cyber & Sci-Fi', 'Estetika retro 80-an dengan matahari synthwave, grid neon magenta, ikan bidadari neon, dan gelembung bintang pixel.', 10000, false, false, '/thumbnails/vaporwave-tank.png', 'wallpapers/vaporwave-tank-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111111', 'Emerald Turtle Lagoon', 'emerald-turtle-lagoon', 'Akuarium', 'Laguna zamrud jernih tempat penyu laut berenang santai bersama kawanan ikan tropis, kerang mutiara, dan rumput laut hijau.', 10000, false, false, '/thumbnails/emerald-turtle-lagoon.png', 'wallpapers/emerald-turtle-lagoon-aquapixel.html'),
  ('11111111-1111-4111-8111-111111111112', 'Starlight Coral Castle', 'starlight-coral-castle', 'Fantasi', 'Istana karang negeri dongeng dengan jendela emas menyala, ikan cupang pelangi, ubur-ubur mini, dan hujan debu bintang.', 10000, true, false, '/thumbnails/starlight-coral-castle.png', 'wallpapers/starlight-coral-castle-aquapixel.html')
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  description = excluded.description,
  price = excluded.price,
  is_pro_only = excluded.is_pro_only,
  is_free = excluded.is_free,
  thumbnail_url = excluded.thumbnail_url,
  storage_file_path = excluded.storage_file_path;
