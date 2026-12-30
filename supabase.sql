-- Replace owner@example.com (3 places) with the shop owner's email, then run in Supabase SQL Editor
create table collections(id bigint generated always as identity primary key,name text,note text,price numeric,original_price numeric,category text,image text,images text[],fabric text,colour text,sleeve text,neck text,occasion text,item_code text,size_chart jsonb,sold_out boolean default false,created_at timestamptz default now());
alter table collections enable row level security;
create policy "public read" on collections for select using (true);
create policy "owner write" on collections for all to authenticated
 using (auth.jwt()->>'email'='owner@example.com') with check (auth.jwt()->>'email'='owner@example.com');
insert into storage.buckets(id,name,public) values('photos','photos',true);
create policy "owner photos" on storage.objects for all to authenticated
 using (bucket_id='photos' and auth.jwt()->>'email'='owner@example.com')
 with check (bucket_id='photos' and auth.jwt()->>'email'='owner@example.com');

-- Migration: add optional offer price & newer columns on existing databases, then reload schema cache
alter table public.collections
  alter column name drop not null,
  add column if not exists original_price numeric,
  add column if not exists images text[],
  add column if not exists sleeve text,
  add column if not exists neck text,
  add column if not exists occasion text;
notify pgrst, 'reload schema';
