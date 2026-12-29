-- Replace owner@example.com (3 places) with the shop owner's email, then run in Supabase SQL Editor
create table collections(id bigint generated always as identity primary key,name text not null,note text,price numeric,category text,image text,fabric text,colour text,item_code text,size_chart jsonb,sold_out boolean default false,created_at timestamptz default now());
alter table collections enable row level security;
create policy "public read" on collections for select using (true);
create policy "owner write" on collections for all to authenticated
 using (auth.jwt()->>'email'='owner@example.com') with check (auth.jwt()->>'email'='owner@example.com');
insert into storage.buckets(id,name,public) values('photos','photos',true);
create policy "owner photos" on storage.objects for all to authenticated
 using (bucket_id='photos' and auth.jwt()->>'email'='owner@example.com')
 with check (bucket_id='photos' and auth.jwt()->>'email'='owner@example.com');
